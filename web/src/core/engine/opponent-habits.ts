/**
 * « Comme tes vrais adversaires » : une fois l'ouverture en place, le bot joue
 * les réponses déjà rencontrées par le joueur, selon leur fréquence ; ailleurs
 * il suit la théorie, et la quitte aussi souvent qu'eux.
 */
import { locateInOpening, positionOf, type OpeningBook } from "./opening-replies";
import { BookOpponentPolicy, weightedChoice, type BookMoveCandidate, type RandomSource } from "./opponent-policy";

/** Une partie réelle : ses premiers coups, et la position avant chacun. */
export interface RealGame {
  moves: readonly { uci: string; fenBefore: string; byPlayer: boolean }[];
}

export interface OpponentHabits {
  /** Parties du joueur passées par cette ouverture, avec cette couleur. */
  gameCount: number;
  /** Celles où le joueur a quitté la théorie le premier. */
  playerExits: number;
  /** Demi-coups qui définissent l'ouverture : le bot les joue toujours. */
  identityLength: number;
  /** Réponses adverses vues au moins `MIN_SEEN` fois au total, par position. */
  replies: Record<string, BookMoveCandidate[]>;
  /** Probabilité, à chaque coup, que l'adversaire sorte des variantes connues. */
  departureRate: number;
  /** La même, dans les seules positions absentes de `replies` : on en sort plus souvent que dans les positions courantes. */
  unseenDepartureRate: number;
}

/** Sous ce nombre de passages, une position ne dit rien des habitudes des adversaires. */
export const MIN_SEEN = 3;
/** Fréquence de sortie par coup adverse, mesurée sur 163 parties réelles dans 7 ouvertures. */
const USUAL_RATE = 0.15;
const USUAL_UNSEEN_RATE = 0.33;
/** Poids de cette fréquence, en coups adverses : elle compte tant que le joueur a peu de parties. */
const USUAL_WEIGHT = 20;

function departureRateOf(turns: readonly { isDeparture: boolean }[], usual: number): number {
  return (turns.filter(({ isDeparture }) => isDeparture).length + USUAL_WEIGHT * usual) / (turns.length + USUAL_WEIGHT);
}

/** `book` : l'ouverture entière (sans variante choisie), dont `line` est l'identité ; `identityFen` : la position qu'elle atteint. */
export function readOpponentHabits(book: OpeningBook, identityFen: string, games: readonly RealGame[]): OpponentHabits {
  const identity = positionOf(identityFen);
  const counts = new Map<string, Map<string, number>>();
  let gameCount = 0;
  let playerExits = 0;
  const turns: { position: string; isDeparture: boolean }[] = [];
  for (const { moves } of games) {
    const start = moves.findIndex(({ fenBefore }) => positionOf(fenBefore) === identity);
    if (start < 0) continue;
    gameCount += 1;
    const played = moves.slice(0, start).map(({ uci }) => uci);
    let isInside = true;
    for (const { uci, fenBefore, byPlayer } of moves.slice(start)) {
      const inTheory: boolean = isInside && locateInOpening(book, played).replies.length > 0;
      played.push(uci);
      isInside = inTheory && locateInOpening(book, played).where !== "out";
      if (byPlayer) {
        if (inTheory && !isInside) playerExits += 1;
        continue;
      }
      const position = positionOf(fenBefore);
      const seen = counts.get(position) ?? new Map<string, number>();
      counts.set(position, seen.set(uci, (seen.get(uci) ?? 0) + 1));
      if (inTheory) turns.push({ position, isDeparture: !isInside });
    }
  }
  const replies: OpponentHabits["replies"] = {};
  for (const [position, seen] of counts) {
    const total = [...seen.values()].reduce((sum, count) => sum + count, 0);
    if (total >= MIN_SEEN) replies[position] = [...seen].map(([uci, count]) => ({ uci, games: count }));
  }
  return {
    gameCount,
    playerExits,
    identityLength: book.line.length,
    replies,
    departureRate: departureRateOf(turns, USUAL_RATE),
    unseenDepartureRate: departureRateOf(turns.filter(({ position }) => !replies[position]), USUAL_UNSEEN_RATE),
  };
}

export interface OpponentReply {
  /** Le coup à jouer ; en cas de sortie, celui à jouer si aucune sortie n'est crédible. */
  uci: string;
  /** Sortir de la théorie : les coups à éviter. `null` : jouer `uci`. */
  avoid: string[] | null;
}

/** Le coup adverse dans `fen`, atteinte par `played` ; `null` : plus rien de connu, le bot joue à son niveau. */
export function chooseOpponentReply(
  { book, habits, isPreciseLine }: { book: OpeningBook; habits: OpponentHabits; /** Une variante choisie : ses réponses priment sur celles des parties. */ isPreciseLine: boolean },
  fen: string,
  played: readonly string[],
  random: RandomSource = { next: () => Math.random() },
): OpponentReply | null {
  const { replies } = locateInOpening(book, played);
  const isSettled = played.length >= habits.identityLength;
  const seen = isSettled && !isPreciseLine ? habits.replies[positionOf(fen)] : undefined;
  const real = seen && weightedChoice(seen, random);
  if (real) return { uci: real, avoid: null };
  const learned = new BookOpponentPolicy({ temperature: 0.35, deviationRate: 0.5 }, random).choose(replies);
  if (!learned) return null;
  return { uci: learned, avoid: isSettled && random.next() < (isPreciseLine ? habits.departureRate : habits.unseenDepartureRate) ? replies.map(({ uci }) => uci) : null };
}
