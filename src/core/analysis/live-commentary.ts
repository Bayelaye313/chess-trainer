/**
 * Une phrase pour CHAQUE coup affiché en revue, les deux camps : la bulle du
 * coach (`game-review-screen.tsx`) s'en sert quand `buildCoachMessage` n'a
 * rien à corriger, pour ne jamais rester vide.
 *  - coup notable du joueur : le texte de `buildCoachMessage` ;
 *  - coup notable de l'adversaire : une phrase à la troisième personne ;
 *  - sinon : une phrase selon la forme du coup (`classifyMoveFx`), choisie par
 *    un index tiré du `ply` pour rester déterministe.
 */
import { buildCoachMessage, type DeviationHint } from "./coach-narrative";
import { classifyMoveFx, type MoveFxKind } from "./move-fx";
import type { TimelinePly } from "./timeline";

export interface LiveCommentaryLine {
  ply: number;
  side: "w" | "b";
  text: string;
}

const NEUTRAL_FALLBACK: readonly ((san: string) => string)[] = [
  (san) => `${san}, sans rien bousculer dans la position.`,
  (san) => `${san} — un coup tranquille, la lutte continue.`,
];

/**
 * Formulations tournantes par catégorie de forme (§12a) — voir le docstring
 * du fichier pour le choix déterministe de l'index. `brilliant`/`critical`/
 * `blunder` n'arrivent JAMAIS jusqu'ici en pratique (`buildCoachMessage`
 * répond toujours pour ces qualités, voir `buildLiveCommentaryLine`) : couvertes
 * quand même, pour un `Record` total plutôt qu'un repli au runtime.
 */
const SHAPE_TEMPLATES: Record<MoveFxKind, readonly ((san: string) => string)[]> = {
  brilliant: NEUTRAL_FALLBACK,
  critical: NEUTRAL_FALLBACK,
  blunder: NEUTRAL_FALLBACK,
  inaccuracy: [
    (san) => `${san} — jouable, mais il y avait plus précis.`,
    (san) => `${san}, une légère imprécision : l'avantage s'effrite un peu.`,
  ],
  excellent: [
    (san) => `${san} — précisément le coup que jouerait le moteur ici.`,
    (san) => `${san}, exécution nette : le meilleur choix disponible dans cette position.`,
  ],
  castle: [
    (san) => `${san} — le Roi se met à l'abri, la tour entre en jeu.`,
    (san) => `Roque (${san}) : la sécurité avant tout, un classique bien exécuté.`,
  ],
  capture: [
    (san) => `${san} rééquilibre le matériel sur l'échiquier.`,
    (san) => `Échange avec ${san} — simplification, chacun compte ses pions.`,
  ],
  development: [
    (san) => `${san} — développement naturel, une pièce de plus entre en jeu.`,
    (san) => `${san} sort la pièce de sa case de départ, gagne en activité.`,
  ],
  neutral: NEUTRAL_FALLBACK,
};

const PLAYER_LABEL: Record<"w" | "b", string> = { w: "Les Blancs", b: "Les Noirs" };

function shapeLine(entry: TimelinePly): string {
  const templates = SHAPE_TEMPLATES[classifyMoveFx(entry)];
  const template = templates[entry.ply % templates.length];
  return `${PLAYER_LABEL[entry.side]} jouent ${template(entry.san)}`;
}

/**
 * Coup adverse à retenir, dit du point de vue du joueur : les phrases de
 * `buildCoachMessage` (« Tu as laissé… ») lui attribueraient l'erreur de
 * l'adversaire. `null` pour un coup adverse sans relief.
 */
function opponentLine(entry: TimelinePly): string | null {
  const analysis = entry.analysis!;
  const better = analysis.bestSan ? ` ${analysis.bestSan} était plus fort.` : "";
  if (analysis.quality === "brilliant") return `${entry.san}, un coup brillant de ton adversaire.`;
  if (analysis.quality === "critical") return `${entry.san}, le seul coup qui tenait la position.`;
  if (analysis.mateMissed) return `${entry.san}, ton adversaire laisse filer un mat forcé.`;
  if (analysis.quality === "blunder") return `${entry.san}, une gaffe de ton adversaire.${better}`;
  if (analysis.quality === "inaccuracy") return `${entry.san}, une imprécision de ton adversaire.${better}`;
  return null;
}

/**
 * Une ligne de commentaire pour CE demi-coup — jamais `null` (voir le
 * docstring du fichier). `deviation` : même signal que `buildCoachMessage`,
 * pour annoncer une sortie de répertoire dans le flux aussi.
 */
export function buildLiveCommentaryLine(entry: TimelinePly, deviation: DeviationHint | null = null): LiveCommentaryLine {
  const notable = entry.analysis && !entry.analysis.byPlayer ? opponentLine(entry) : buildCoachMessage(entry, deviation)?.text;

  const text = notable ? `${PLAYER_LABEL[entry.side]} : ${notable}` : shapeLine(entry);
  return { ply: entry.ply, side: entry.side, text };
}
