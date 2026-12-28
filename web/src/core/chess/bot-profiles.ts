import type { AnalysisLimit } from "../analysis/types";
import type { WeakPlay } from "../engine/weak-move";

/**
 * Les 6 profils de bots du Sparring Humain Local (onglet « Jouer contre des
 * Bots », `client/features/play`).
 *
 * Purement des données + une petite règle de tirage du temps de réflexion —
 * aucune dépendance framework, importable aussi bien du hook client
 * (`use-play-game.ts`) que du schéma serveur (`server/db/schema/bot-game-results.ts`,
 * en import de TYPE seulement) et des actions serveur (`server/actions/play.ts`).
 */
export type BotProfileId = "poussin" | "apprenti" | "amateur" | "club" | "champion" | "stockfish";

export interface BotProfile {
  id: BotProfileId;
  /** Étiquette enregistrée avec la partie (`games.opponentName`). */
  label: string;
  /**
   * ELO cible envoyé à `UCI_Elo` (voir `stockfish-engine.ts#configure`), dont
   * le plancher réel est 1320. `null` = pas de bride moteur : pleine force
   * (Stockfish), ou affaiblissement par `weakPlay` (niveaux débutants).
   */
  elo: number | null;
  /** Affaiblissement sous 1320 : tirage parmi tous les coups notés, voir `engine/weak-move.ts`. */
  weakPlay: WeakPlay | null;
  /**
   * Force du bot, pour l'affichage et la performance de fin de partie.
   * - Niveaux débutants : MESURÉE par `scripts/measure-bot-levels.mts` (chaîne
   *   de matchs ancrée sur Stockfish 1320, 198 parties par match, 2026-12-28 :
   *   604 ± 106, 849 ± 87, 1158 ± 54), arrondie. À remesurer après tout
   *   changement de `weakPlay` ou `WEAK_SEARCH`.
   * - Club, Champion : l'étalonnage de Stockfish lui-même (`UCI_Elo`).
   * - Stockfish : repère conventionnel, pas une force mesurée ; l'interface
   *   n'affiche pas ce chiffre.
   */
  nominalElo: number;
  /**
   * Fenêtre de temps de réflexion simulé (ms), tirée au hasard à chaque coup,
   * pour donner l'impression d'un adversaire qui réfléchit plutôt qu'un
   * métronome. `null` pour Stockfish, qui cherche à profondeur fixe.
   */
  thinkTimeRangeMs: readonly [number, number] | null;
  /** Profondeur de recherche fixe — seul le profil 💀 Stockfish en a une. */
  searchDepth: number | null;
}

/** Recherche commune aux niveaux débutants : tous les coups légaux, peu profond. */
export const WEAK_SEARCH = { depth: 4, lines: 60 } as const;

export const BOT_PROFILES: readonly BotProfile[] = [
  {
    id: "poussin",
    label: "🐣 Poussin (Grand débutant)",
    elo: null,
    weakPlay: { temperature: 150, mistakeRate: 0.46, maxMistakeCp: 1150 },
    nominalElo: 600,
    thinkTimeRangeMs: [900, 1800],
    searchDepth: null,
  },
  {
    id: "apprenti",
    label: "🟢 Apprenti (Débutant)",
    elo: null,
    weakPlay: { temperature: 100, mistakeRate: 0.32, maxMistakeCp: 930 },
    nominalElo: 850,
    thinkTimeRangeMs: [900, 1800],
    searchDepth: null,
  },
  {
    id: "amateur",
    label: "🔵 Amateur (Occasionnel)",
    elo: null,
    weakPlay: { temperature: 65, mistakeRate: 0.205, maxMistakeCp: 660 },
    nominalElo: 1150,
    thinkTimeRangeMs: [800, 1600],
    searchDepth: null,
  },
  {
    id: "club",
    label: "🟡 Club (Intermédiaire)",
    elo: 1500,
    weakPlay: null,
    nominalElo: 1500,
    thinkTimeRangeMs: [700, 1400],
    searchDepth: null,
  },
  {
    id: "champion",
    label: "🔴 Champion (Avancé)",
    elo: 2000,
    weakPlay: null,
    nominalElo: 2000,
    thinkTimeRangeMs: [500, 1000],
    searchDepth: null,
  },
  {
    id: "stockfish",
    label: "💀 Stockfish (Maître)",
    elo: null,
    weakPlay: null,
    nominalElo: 3200,
    thinkTimeRangeMs: null,
    searchDepth: 16,
  },
];

export function getBotProfile(id: BotProfileId): BotProfile {
  const profile = BOT_PROFILES.find((candidate) => candidate.id === id);
  if (!profile) throw new Error(`Profil de bot inconnu : ${id}`);
  return profile;
}

/**
 * Limite de recherche à envoyer au moteur pour le PROCHAIN coup du bot.
 *
 * Un temps de réflexion simulé (tous sauf Stockfish) est retiré à chaque
 * appel dans sa fenêtre — jamais le même coup après coup, voir
 * `thinkTimeRangeMs`. Le profil Stockfish ignore cette fenêtre : profondeur
 * fixe, aucune borne de temps.
 */
export function pickMoveLimit(profile: BotProfile): AnalysisLimit {
  if (profile.searchDepth !== null) return { depth: profile.searchDepth };
  const [min, max] = profile.thinkTimeRangeMs!;
  return { movetimeMs: Math.round(min + Math.random() * (max - min)) };
}
