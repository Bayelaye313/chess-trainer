import type { HangingPiece, PositionReading } from "@/core/training/calm-position";

const PIECE: Record<HangingPiece["type"], { mine: string; theirs: string }> = {
  p: { mine: "ton pion", theirs: "son pion" },
  n: { mine: "ton cavalier", theirs: "son cavalier" },
  b: { mine: "ton fou", theirs: "son fou" },
  r: { mine: "ta tour", theirs: "sa tour" },
  q: { mine: "ta dame", theirs: "sa dame" },
  k: { mine: "ton roi", theirs: "son roi" },
};

const list = (pieces: readonly HangingPiece[], side: "mine" | "theirs") => pieces.map(({ square, type }) => `${PIECE[type][side]} en ${square}`);
const sentence = (text: string) => `${text[0].toUpperCase()}${text.slice(1)}.`;

/** Ce qu'il fallait voir, dans l'ordre des trois questions. Vide : la position est calme. */
export function whatToSee({ signal, mine, theirs }: PositionReading, opponentSan: string): string[] {
  const seen: string[] = [];
  if (signal === "check") seen.push("Tu es en échec.");
  if (opponentSan.includes("x")) seen.push(`Il vient de prendre : ${opponentSan}.`);
  const hanging = [...list(mine, "mine"), ...list(theirs, "theirs")];
  if (hanging.length > 0) seen.push(sentence(`${hanging.length > 1 ? "pièces en prise" : "pièce en prise"} : ${hanging.join(", ")}`));
  return seen;
}
