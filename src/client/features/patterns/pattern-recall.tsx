"use client";

/** Le rappel du jour : des patterns mélangés, sans leur nom. On joue, puis on dit ce qu'on a vu. */
import { useState } from "react";
import { ArrowLeft, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { CoachSays } from "@/client/features/programme/coach-stage";
import { findPattern } from "@/core/patterns/catalog";
import type { RecallItem } from "@/core/patterns/types";
import { savePatternResult } from "@/server/actions/patterns";
import { PatternPuzzle, SeriesProgress, type PatternPuzzleResult } from "./pattern-puzzle";

export function PatternRecall({ items, onExit, onOpen }: { items: readonly RecallItem[]; onExit: () => void; onOpen: (patternId: string) => void }) {
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<(boolean | null)[]>(() => items.map(() => null));
  const [named, setNamed] = useState<(boolean | null)[]>(() => items.map(() => null));
  const [failed, setFailed] = useState(false);
  const item = items[index];

  const record = (result: PatternPuzzleResult) => {
    setResults((all) => all.map((value, i) => (i === index ? result.solved && !result.hinted : value)));
    savePatternResult({ patternId: item.patternId, puzzleId: item.position.puzzle_id, ...result }).then(() => setFailed(false), () => setFailed(true));
  };

  return (
    <div className="space-y-5">
      <header className="flex items-center gap-1">
        <Button variant="ghost" onClick={onExit} aria-label="Retour à l'Académie" className="-ml-4 shrink-0">
          <ArrowLeft aria-hidden="true" />
          <span className="hidden sm:inline">Académie</span>
        </Button>
        <h1 className="min-w-0 flex-1 font-display text-[22px] leading-tight font-extrabold tracking-tight sm:text-[34px]">Rappel du jour</h1>
      </header>
      {item ? (
        <div className="space-y-3">
          <SeriesProgress label="Position" index={index} results={results} />
          {failed && (
            <p role="alert" className="text-sm text-danger">
              Le dernier résultat n&apos;a pas pu être enregistré. Vérifie ta connexion.
            </p>
          )}
          <PatternPuzzle
            key={`${item.patternId}-${item.position.puzzle_id}`}
            position={item.position}
            prompt="Comme en partie : je ne te dis pas quel pattern chercher."
            solvedTitle="Trouvé !"
            afterwards={<WhichPattern item={item} onAnswer={(isRight) => setNamed((all) => all.map((value, i) => (i === index ? isRight : value)))} />}
            onResult={record}
            onNext={() => setIndex(index + 1)}
          />
        </div>
      ) : (
        <Summary items={items} results={results} named={named} onExit={onExit} onOpen={onOpen} />
      )}
    </div>
  );
}

function WhichPattern({ item: { patternId, choices }, onAnswer }: { item: RecallItem; onAnswer: (isRight: boolean) => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const answer = findPattern(patternId)!;
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 font-semibold">Quel pattern as-tu vu ?</legend>
      <ul className="grid gap-2 sm:grid-cols-2">
        {choices.map(({ id, titre }) => (
          <li key={id}>
            <button
              type="button"
              disabled={picked !== null}
              onClick={() => {
                setPicked(id);
                onAnswer(id === patternId);
              }}
              className={cx(
                "flex min-h-11 w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                picked === null ? "border-border bg-surface hover:border-border-strong hover:bg-surface-muted" : id === patternId ? "border-success bg-success/8 font-medium" : id === picked ? "border-danger bg-danger/8" : "border-border text-foreground-muted",
              )}
            >
              <span className="min-w-0 flex-1">{titre}</span>
              {picked !== null && id === patternId && <Check aria-label="Bonne réponse" className="size-4 shrink-0 text-success" />}
              {picked === id && id !== patternId && <X aria-label="Ta réponse" className="size-4 shrink-0 text-danger" />}
            </button>
          </li>
        ))}
      </ul>
      {picked !== null && <p className="text-sm text-foreground-muted">Le signal : {answer.signal}</p>}
    </fieldset>
  );
}

function Summary({ items, results, named, onExit, onOpen }: { items: readonly RecallItem[]; results: readonly (boolean | null)[]; named: readonly (boolean | null)[]; onExit: () => void; onOpen: (patternId: string) => void }) {
  const rows = [...new Set(items.map(({ patternId }) => patternId))].map((id) => {
    const mine = items.flatMap((item, index) => (item.patternId === id ? [index] : []));
    return { id, titre: findPattern(id)!.titre, total: mine.length, found: mine.filter((i) => results[i]).length };
  });
  const answered = named.filter((value) => value !== null).length;
  return (
    <div className="mx-auto max-w-[640px] space-y-4">
      <CoachSays tone="success" title={`${results.filter(Boolean).length} sur ${items.length} trouvés sans aide.`}>
        {answered > 0 && (
          <p>
            Tu as nommé le bon pattern {named.filter(Boolean).length} fois sur {answered}.
          </p>
        )}
        <p>Ce que tu retiens bien reviendra plus tard. Ce que tu as raté revient demain.</p>
      </CoachSays>
      <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
        {rows.map(({ id, titre, found, total }) => (
          <li key={id} className="flex min-h-14 items-center gap-3 px-4 py-2">
            <span className="min-w-0 flex-1 font-medium">{titre}</span>
            <span className="font-mono text-sm text-foreground-muted">
              {found}/{total}
            </span>
            {found * 3 < total * 2 && (
              <Button size="sm" onClick={() => onOpen(id)} aria-label={`Revoir le cours : ${titre}`}>
                Revoir
              </Button>
            )}
          </li>
        ))}
      </ul>
      <Button variant="primary" onClick={onExit}>
        Retour à l&apos;Académie
      </Button>
    </div>
  );
}
