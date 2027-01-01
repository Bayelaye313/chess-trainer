import { scopedGet, scopedSet } from "@/client/storage/user-storage";
import { ChessBishop, ChessKing, ChessKnight, ChessPawn, ChessQueen, ChessRook, Egg, type LucideIcon } from "lucide-react";
import type { BotProfileId } from "@/core/chess/bot-profiles";
import { findTimeControl } from "@/core/chess/clock";

/**
 * Table d'affichage des bots (couche UI) : `core/chess/bot-profiles.ts`
 * garde ses libellés d'origine (avec emojis), l'interface montre un nom, un
 * niveau et une icône d'une seule bibliothèque.
 */
export const BOT_DISPLAY: Record<BotProfileId, { name: string; level: string; blurb: string; icon: LucideIcon }> = {
  poussin: { name: "Poussin", level: "Grand débutant", blurb: "Laisse souvent des pièces en prise. Idéal pour une première partie.", icon: Egg },
  apprenti: { name: "Apprenti", level: "Débutant", blurb: "Connaît les règles et prend ce qui traîne, mais se trompe encore souvent.", icon: ChessPawn },
  amateur: { name: "Amateur", level: "Occasionnel", blurb: "Joue des coups sensés, avec une erreur de temps en temps.", icon: ChessKnight },
  club: { name: "Club", level: "Intermédiaire", blurb: "Joue comme un joueur de club : ne laisse pas de pièce en prise et prend ce que tu donnes.", icon: ChessBishop },
  champion: { name: "Champion", level: "Avancé", blurb: "Calculateur redoutable de tournoi.", icon: ChessRook },
  expert: { name: "Expert", level: "Très fort", blurb: "Le plus fort des bots humains : il te punit à la moindre imprécision, sans jouer comme une machine.", icon: ChessKing },
  stockfish: { name: "Stockfish", level: "Maître", blurb: "Puissance brute, sans aucune bride.", icon: ChessQueen },
};

/** Dernier réglage choisi, rejoué par « Commencer » et par le raccourci de l'accueil. */
export const LAST_SETUP_KEY = "chess-trainer:last-bot-setup";

export interface BotSetup {
  profileId: BotProfileId;
  color: "w" | "b";
  /** Cadence « 600+5 », `null` sans pendule. */
  timeControl: string | null;
}

export function readLastSetup(): BotSetup | null {
  try {
    const raw = scopedGet("local", LAST_SETUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BotSetup>;
    if (!parsed.profileId || !(parsed.profileId in BOT_DISPLAY) || (parsed.color !== "w" && parsed.color !== "b")) return null;
    // Réglage enregistré avant l'arrivée de la pendule : pas de cadence.
    const timeControl = findTimeControl(parsed.timeControl ?? null)?.id ?? null;
    return { profileId: parsed.profileId, color: parsed.color, timeControl };
  } catch {
    return null;
  }
}

export function writeLastSetup(setup: BotSetup): void {
  try {
    scopedSet("local", LAST_SETUP_KEY, JSON.stringify(setup));
  } catch {
    // Stockage indisponible (navigation privée) : le choix n'est simplement pas mémorisé.
  }
}

/**
 * Nom d'adversaire tel qu'affiché : les parties contre le bot enregistrent le
 * libellé du profil (« 🟢 Poussin (Débutant) ») ; l'interface retire l'emoji
 * de tête. Les pseudos importés passent inchangés.
 */
export function displayOpponentName(name: string | null): string {
  if (!name) return "Adversaire inconnu";
  return name.replace(/^[^\p{L}\p{N}]+/u, "").trim() || name;
}
