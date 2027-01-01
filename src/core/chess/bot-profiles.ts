import type { AnalysisLimit } from "../analysis/types";
import type { HumanPlay } from "../engine/human-move";
import type { WeakPlay } from "../engine/weak-move";

/**
 * Les 7 profils de bots du Sparring Humain Local (onglet « Jouer contre des
 * Bots », `client/features/play`).
 *
 * Purement des données + une petite règle de tirage du temps de réflexion —
 * aucune dépendance framework, importable aussi bien du hook client
 * (`use-play-game.ts`) que du schéma serveur (`server/db/schema/bot-game-results.ts`,
 * en import de TYPE seulement) et des actions serveur (`server/actions/play.ts`).
 */
export type BotProfileId = "poussin" | "apprenti" | "amateur" | "club" | "champion" | "expert" | "stockfish";

export interface BotProfile {
  id: BotProfileId;
  /** Étiquette enregistrée avec la partie (`games.opponentName`). */
  label: string;
  /** Jeu humain (réseau Maia-3), voir `engine/human-move.ts`. `null` : Stockfish joue lui-même. */
  human: HumanPlay | null;
  /**
   * Secours si le réseau n'a pas pu être chargé, comme `weakPlay` (force sur l'échelle des moteurs, seulement voisine).
   * ELO cible envoyé à `UCI_Elo` (voir `stockfish-engine.ts#configure`), dont
   * le plancher réel est 1320. `null` = pas de bride moteur : pleine force
   * (Stockfish), ou affaiblissement par `weakPlay` (niveaux débutants).
   */
  elo: number | null;
  /** Affaiblissement sous 1320 : tirage parmi tous les coups notés, voir `engine/weak-move.ts`. */
  weakPlay: WeakPlay | null;
  /**
   * Force du bot, pour l'affichage et la performance de fin de partie, sur
   * l'échelle Lichess (blitz) : MESURÉE par `scripts/measure-bot-levels.mts
   * humain`, chaque bot contre le réseau imitant tel quel un joueur de ce
   * classement. Expert, lui, est mesuré contre Champion : en haut de l'échelle
   * le réseau resserre les écarts, et un bot à égalité avec son « 2350 » ne
   * battait Champion qu'à 62 %, au lieu de 88 %.
   * À remesurer après tout changement de `human` ou `HUMAN_SEARCH`.
   * `human.rating` est plus bas que ce chiffre : un joueur relu, qui gaffe
   * moins que ses pairs, gagne plus souvent qu'eux.
   * Stockfish : repère conventionnel, pas une force mesurée ; l'interface
   * n'affiche pas ce chiffre.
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

/** Relecture d'un bot humain : son coup, la réponse, les prises qui suivent. Plus profond, il verrait des combinaisons qu'un joueur de son niveau rate. */
export const HUMAN_SEARCH = { depth: 2, lines: 60 } as const;

export const BOT_PROFILES: readonly BotProfile[] = [
  {
    id: "poussin",
    label: "🐣 Poussin (Grand débutant)",
    human: { rating: 600, temperature: 1, topP: 0.98, vigilance: 0.1 },
    elo: null,
    weakPlay: { temperature: 150, mistakeRate: 0.46, maxMistakeCp: 1150 },
    nominalElo: 600,
    thinkTimeRangeMs: [900, 1800],
    searchDepth: null,
  },
  {
    id: "apprenti",
    label: "🟢 Apprenti (Débutant)",
    human: { rating: 650, temperature: 1, topP: 0.97, vigilance: 0.3 },
    elo: null,
    weakPlay: { temperature: 100, mistakeRate: 0.32, maxMistakeCp: 930 },
    nominalElo: 850,
    thinkTimeRangeMs: [900, 1800],
    searchDepth: null,
  },
  {
    id: "amateur",
    label: "🔵 Amateur (Occasionnel)",
    human: { rating: 780, temperature: 0.9, topP: 0.93, vigilance: 0.8 },
    elo: null,
    weakPlay: { temperature: 65, mistakeRate: 0.205, maxMistakeCp: 660 },
    nominalElo: 1150,
    thinkTimeRangeMs: [800, 1600],
    searchDepth: null,
  },
  {
    id: "club",
    label: "🟡 Club (Intermédiaire)",
    human: { rating: 950, temperature: 1, topP: 0.93, vigilance: 1 },
    elo: 1500,
    weakPlay: null,
    nominalElo: 1500,
    thinkTimeRangeMs: [700, 1400],
    searchDepth: null,
  },
  {
    id: "champion",
    label: "🔴 Champion (Avancé)",
    human: { rating: 1620, temperature: 0.85, topP: 0.93, vigilance: 1 },
    elo: 2000,
    weakPlay: null,
    nominalElo: 2000,
    thinkTimeRangeMs: [500, 1000],
    searchDepth: null,
  },
  {
    id: "expert",
    label: "🟣 Expert (Très fort)",
    human: { rating: 2250, temperature: 0.85, topP: 0.93, vigilance: 1 },
    elo: 2350,
    weakPlay: null,
    nominalElo: 2350,
    thinkTimeRangeMs: [500, 1000],
    searchDepth: null,
  },
  {
    id: "stockfish",
    label: "💀 Stockfish (Maître)",
    human: null,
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
