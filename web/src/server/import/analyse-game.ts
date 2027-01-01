import "server-only";
import { Chess, DEFAULT_POSITION, type Move } from "chess.js";
import { applyBookOverride, evaluateMove, uciOf, type EvaluatedMove } from "@/core/analysis/evaluate-move";
import type { PositionAnalyser } from "@/core/analysis/types";
import type { EngineTeam } from "@/server/engine/engine-team";
import { gameOutcome } from "@/core/chess/termination";
import type { GameResult } from "@/core/chess/types";
import { findBookMove, type OpeningMatch } from "./openings";

export interface ImportedMoveResult {
  ply: number;
  side: "w" | "b";
  byPlayer: boolean;
  evaluated: EvaluatedMove;
}

/** Ce que le PGN dit de la partie, sans moteur. */
export interface ImportedGameInfo {
  playerColor: "w" | "b";
  opponentName: string | null;
  opponentRating: number | null;
  playerRating: number | null;
  initialFen: string;
  finalFen: string;
  result: GameResult | null;
  termination: string | null;
  /** Tag PGN `TimeControl` brut ("600+5"), `null` s'il est absent — voir `lib/time-control.ts` pour l'affichage. */
  timeControl: string | null;
  playedAt: Date;
}

export interface ImportedGameResult extends ImportedGameInfo {
  externalId: string;
  pgn: string;
  moves: ImportedMoveResult[];
  /** Code ECO de la dernière position théorique atteinte, `null` si aucun coup n'était répertorié. */
  eco: string | null;
  /** Nom de l'ouverture assorti à `eco`. */
  openingName: string | null;
}

function parseResultHeader(raw: string | undefined): GameResult | null {
  if (raw === "1-0" || raw === "0-1" || raw === "1/2-1/2") return raw;
  return null;
}

/**
 * Reconstruit la date de la partie depuis les en-têtes PGN, plus précis
 * d'abord : Lichess fournit UTCDate/UTCTime, Chess.com Date/StartTime. Sans
 * rien d'exploitable, on retombe sur l'instant de l'import — imprécis mais
 * jamais bloquant.
 */
function parsePlayedAt(headers: Record<string, string>): Date {
  const date = headers.UTCDate ?? headers.Date;
  const time = headers.UTCTime ?? headers.StartTime ?? "00:00:00";
  if (date && /^\d{4}\.\d{2}\.\d{2}$/.test(date)) {
    const parsed = new Date(`${date.replaceAll(".", "-")}T${time}Z`);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

function parseRating(raw: string | undefined): number | null {
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * Lit une partie sans l'analyser. `null` quand elle doit être ignorée : PGN
 * illisible, variante non standard, ou pseudo ne correspondant à aucun des deux
 * camps (sécurité — le prototype Python avait la même garde).
 */
export function readImportedGame(pgn: string, username: string): { info: ImportedGameInfo; history: Move[] } | null {
  const chess = new Chess();
  try {
    chess.loadPgn(pgn);
  } catch {
    return null;
  }

  const headers = chess.getHeaders();
  if (headers.Variant && headers.Variant !== "Standard" && headers.Variant !== "From Position") {
    return null;
  }

  const white = headers.White ?? "";
  const black = headers.Black ?? "";
  let playerColor: "w" | "b";
  if (white.toLowerCase() === username.toLowerCase()) playerColor = "w";
  else if (black.toLowerCase() === username.toLowerCase()) playerColor = "b";
  else return null;

  const history = chess.history({ verbose: true });
  const outcome = gameOutcome(chess);
  return {
    history,
    info: {
      playerColor,
      opponentName: (playerColor === "w" ? black : white) || null,
      opponentRating: parseRating(playerColor === "w" ? headers.BlackElo : headers.WhiteElo),
      playerRating: parseRating(playerColor === "w" ? headers.WhiteElo : headers.BlackElo),
      initialFen: history[0]?.before ?? DEFAULT_POSITION,
      finalFen: chess.fen(),
      result: outcome?.result ?? parseResultHeader(headers.Result),
      termination: outcome?.termination ?? headers.Termination ?? null,
      timeControl: headers.TimeControl ?? null,
      playedAt: parsePlayedAt(headers),
    },
  };
}

/**
 * Analyse une partie importée : qualifie TOUS les coups, joueur comme
 * adversaire — contrairement à la partie live (voir usePlayGame), qui n'évalue
 * que le joueur au fil de l'eau. `byPlayer` distingue les deux à la lecture :
 * les statistiques (précision, decks de révision, moments clés) restent
 * scopées au joueur, mais l'adversaire est désormais visible sur l'échiquier
 * et dans le journal de la revue de partie.
 *
 * Les positions sont d'abord toutes évaluées par l'équipe de moteurs, une seule
 * fois chacune : celle d'après un coup est celle d'avant le suivant.
 *
 * Renvoie `null` quand la partie doit être ignorée (voir `readImportedGame`).
 */
export async function analyseImportedGame(
  team: Pick<EngineTeam, "evaluateGame">,
  pgn: string,
  externalId: string,
  username: string,
  depth: number,
  /** Appelé après chaque position, avec la part déjà analysée (de 0 à 1). */
  onProgress?: (share: number) => void,
): Promise<ImportedGameResult | null> {
  const read = readImportedGame(pgn, username);
  if (!read) return null;
  const { info, history: verboseHistory } = read;
  const isOver = new Chess(info.finalFen).isGameOver();
  const evaluations = await team.evaluateGame([...verboseHistory.map((move) => move.before), ...(isOver ? [] : [info.finalFen])], depth, onProgress);
  const analyser: PositionAnalyser = {
    analyse: async (fen) => {
      const evaluation = evaluations.get(fen);
      if (!evaluation) throw new Error(`Position non évaluée : ${fen}`);
      return evaluation;
    },
  };

  const moves: ImportedMoveResult[] = [];
  // Une fois sorti de la théorie répertoriée, on n'y revient jamais dans cette
  // fonction — même si une position plus tard transpose par coïncidence vers
  // une entrée cataloguée. « Théorique » doit rester un préfixe continu depuis
  // le premier coup, pas un statut qui clignote au hasard des transpositions.
  let stillInBook = true;
  // Dernière position théorique atteinte : la base ECO catalogue des
  // positions de plus en plus profondes coup après coup, donc le dernier
  // coup encore répertorié porte l'ECO le plus précis pour cette partie.
  let lastBookMatch: OpeningMatch | null = null;
  for (let i = 0; i < verboseHistory.length; i += 1) {
    const move = verboseHistory[i];
    try {
      // Le coup adverse qui a mené à cette position — sert à `evaluateMove`
      // pour reconnaître une reprise évidente (voir `isObviousRecapture`,
      // `evaluate-move.ts`). `null` sur le tout premier coup de la partie.
      const previous = i > 0 ? verboseHistory[i - 1] : null;
      const previousMove = previous ? { to: previous.to, wasCapture: Boolean(previous.captured) } : null;
      const evaluated = await evaluateMove(analyser, move.before, uciOf(move), { depth }, previousMove);

      // Le graphe d'évaluation garde cpBefore/cpAfter du moteur — seule la
      // qualité change : ce coup n'est plus noté, il est théorique. Voir
      // applyBookOverride pour la règle (docs/04-REGLES-ANALYSE.md « Book Moves »).
      const book = stillInBook ? findBookMove(move.after) : null;
      if (stillInBook && !book) stillInBook = false;
      if (book) lastBookMatch = book;
      const finalEvaluated = applyBookOverride(evaluated, book !== null);

      moves.push({
        ply: i + 1,
        side: move.color,
        byPlayer: move.color === info.playerColor,
        evaluated: finalEvaluated,
      });
    } catch {
      // Un coup isolé qui échoue à s'analyser ne doit pas faire perdre toute la partie.
    }
  }

  return {
    ...info,
    externalId,
    pgn,
    moves,
    eco: lastBookMatch?.eco ?? null,
    openingName: lastBookMatch?.name ?? null,
  };
}
