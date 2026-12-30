"use client";

/**
 * Séance sur un deck : charge le premier puzzle dû, l'affiche via
 * `PuzzleBoard`, puis enchaîne sur le suivant après chaque réponse notée
 * (`submitPuzzleAnswer`). S'arrête quand `getNextPuzzle` ne renvoie plus rien
 * — le deck est à jour pour aujourd'hui.
 */
import { CircleCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { DECKS, type DeckId } from "@/core/chess/decks";
import type { ReviewGrade } from "@/core/puzzle/auto-grade";
import { getNextPuzzle, submitPuzzleAnswer } from "@/server/actions/practice";
import type { DeckPuzzle } from "@/server/queries/reviews";
import { PuzzleBoard } from "../board/puzzle-board";

type SessionState = { status: "loading" } | { status: "empty" } | { status: "puzzle"; puzzle: DeckPuzzle };

export function PuzzleSession({ deckId, onExit }: { deckId: DeckId; onExit: () => void }) {
  const [state, setState] = useState<SessionState>({ status: "loading" });
  const [solvedCount, setSolvedCount] = useState(0);

  const deckTitle = DECKS.find((deck) => deck.id === deckId)?.title ?? deckId;

  // `deckId` ne change jamais pour une instance montée : `ReviewsScreen`
  // démonte/remonte `PuzzleSession` en entier à chaque sélection de deck
  // (bascule dashboard ↔ session). L'état initial (`loading`, 0 résolu)
  // couvre donc déjà le cas « nouveau deck » — l'effet n'a que le chargement
  // asynchrone à faire.
  useEffect(() => {
    let cancelled = false;
    getNextPuzzle(deckId).then((puzzle) => {
      if (!cancelled) setState(puzzle ? { status: "puzzle", puzzle } : { status: "empty" });
    });
    return () => {
      cancelled = true;
    };
  }, [deckId]);

  async function handleGraded(
    puzzle: DeckPuzzle,
    grade: ReviewGrade,
    playedUci: string | null,
    solvedMs: number,
  ) {
    await submitPuzzleAnswer({ puzzleId: puzzle.id, grade, playedUci, solvedMs });
    setSolvedCount((count) => count + 1);
    const next = await getNextPuzzle(deckId);
    setState(next ? { status: "puzzle", puzzle: next } : { status: "empty" });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight sm:text-[34px]">{deckTitle}</h1>
          {solvedCount > 0 && (
            <p className="text-sm text-foreground-muted">
              {solvedCount} puzzle{solvedCount > 1 ? "s" : ""} résolu{solvedCount > 1 ? "s" : ""} cette session.
            </p>
          )}
        </div>
        <Button variant="ghost" onClick={onExit} className="shrink-0">
          <X aria-hidden="true" />
          Quitter la session
        </Button>
      </div>

      {state.status === "loading" && (
        <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-foreground-muted">
          Chargement du puzzle…
        </p>
      )}

      {state.status === "empty" && (
        <div className="rounded-lg border border-border bg-surface p-8 text-center">
          <p className="flex items-center justify-center gap-2 text-lg font-semibold"><CircleCheck aria-hidden="true" className="size-5 text-success" />Deck à jour</p>
          <p className="mt-1 text-sm text-foreground-muted">
            {solvedCount > 0
              ? `${solvedCount} puzzle${solvedCount > 1 ? "s" : ""} résolu${solvedCount > 1 ? "s" : ""} — plus rien à réviser ici pour l'instant.`
              : "Aucune carte due dans ce deck pour l'instant."}
          </p>
          <Button variant="primary" onClick={onExit} className="mt-4">
            Retour aux decks
          </Button>
        </div>
      )}

      {state.status === "puzzle" && (
        <PuzzleBoard
          key={state.puzzle.id}
          puzzle={state.puzzle}
          coachComment={state.puzzle.coachComment}
          onGraded={(grade, playedUci, solvedMs) => handleGraded(state.puzzle, grade, playedUci, solvedMs)}
        />
      )}
    </div>
  );
}
