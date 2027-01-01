/**
 * « Est-ce que je refais cette erreur ? » : deux fautes se ressemblent quand
 * elles coûtent la même chose, lue dans les suites du moteur (`fault-reason.ts`).
 * Une faute que le matériel n'explique pas n'est comparée à aucune autre.
 */
import { faultReason, type ExchangeLead, type FaultReason } from "@/core/analysis/fault-reason";

export type FaultFamily = "loses_at_once" | "loses_later" | "loses_pawn" | "lets_queen" | "missed_gain" | "missed_mate" | "mated";

/** Autres parties comparées, les plus récentes. */
export const REPEAT_GAMES = 30;
/** En dessous, « jamais » ou « souvent » ne voudrait rien dire. */
export const REPEAT_MIN_GAMES = 10;
/** Part des parties où l'erreur revient, à partir de laquelle elle est annoncée comme répétée : une sur six. */
const REPEATED = 1 / 6;

export interface FaultRepeat {
  family: FaultFamily;
  /** Parties où une faute de la même famille apparaît, sur combien de comparées. */
  games: number;
  compared: number;
}

export interface FaultPosition {
  fen: string;
  lead: ExchangeLead | null;
  uci: string;
  refutation: readonly string[];
  bestLine: readonly string[];
  before: number;
  after: number;
}

/** Ce que coûte le coup de la partie ; `null` : il l'a finie, il n'y a pas de suite à lire. */
export function reasonOf({ fen, lead, uci, refutation, bestLine, before, after }: FaultPosition): FaultReason | null {
  return refutation.length === 0 ? null : faultReason({ fen, lead: lead ?? undefined, playedUci: uci, refutation, best: bestLine, before, after });
}

export function familyOf(reason: FaultReason | null): FaultFamily | null {
  if (!reason || reason.kind === "unclear") return null;
  if (reason.kind !== "loses") return reason.kind;
  if (reason.promotes) return "lets_queen";
  if (reason.lost[0] === "p") return "loses_pawn";
  return reason.moves === 0 ? "loses_at_once" : "loses_later";
}

const FAMILY_TEXT: Record<FaultFamily, string> = {
  loses_at_once: "Perdre une pièce dès la réponse de ton adversaire",
  loses_later: "Perdre une pièce quelques coups plus tard",
  loses_pawn: "Perdre un pion ou plus",
  lets_queen: "Laisser ton adversaire faire une dame",
  missed_gain: "Laisser passer un gain de matériel",
  missed_mate: "Laisser passer un mat forcé",
  mated: "Te faire mater de force",
};

/** `null` : pas assez de parties pour se prononcer. */
export function describeRepeat({ family, games, compared }: FaultRepeat): { isRepeated: boolean; title: string; text: string } | null {
  if (compared < REPEAT_MIN_GAMES) return null;
  const isRepeated = games / compared >= REPEATED;
  const count = games === 0 ? "ça n'est arrivé dans aucune" : isRepeated ? `c'est aussi arrivé dans ${games}` : `c'est arrivé dans ${games} seulement`;
  return {
    isRepeated,
    title: isRepeated ? "Une erreur que tu répètes" : games === 0 ? "Une erreur isolée" : "Une erreur occasionnelle",
    text: `${FAMILY_TEXT[family]} : ${count} de tes ${compared} autres parties les plus récentes.`,
  };
}
