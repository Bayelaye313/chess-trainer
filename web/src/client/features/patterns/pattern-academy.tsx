"use client";

/**
 * Ouvre le cours d'un pattern (`?pattern=`, `?etape=`) ou le rappel du jour
 * (`?rappel=1`), sinon l'accueil. L'adresse décide : « précédent » referme.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useTrail, useUrlState } from "@/client/navigation/use-trail";
import type { PatternLessonPayload, PatternOverview, RecallItem } from "@/core/patterns/types";
import { startPatternLesson, startPatternRecall } from "@/server/actions/patterns";
import { PatternHome } from "./pattern-home";
import { PatternLesson } from "./pattern-lesson";
import { PatternRecall } from "./pattern-recall";

type Session = { key: string; lesson: PatternLessonPayload; step: string | null } | { key: string; recall: RecallItem[] };
const RECALL = "rappel";

export function PatternAcademy({ overview, children }: { overview: PatternOverview; children: ReactNode }) {
  const router = useRouter();
  const { back } = useTrail();
  const { params, setUrl } = useUrlState();
  const wanted = params.get("rappel") ? RECALL : params.get("pattern");
  const step = params.get("etape");
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Une demande plus récente annule la précédente ; revenir à l'accueil relit la progression.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (!wanted) {
      if (wasOpen.current) router.refresh();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    let cancelled = false;
    const load = async (): Promise<Session | null> => {
      if (wanted === RECALL) {
        const recall = await startPatternRecall();
        return recall.length > 0 ? { key: wanted, recall } : null;
      }
      const lesson = await startPatternLesson(wanted);
      return lesson && { key: wanted, lesson, step };
    };
    const giveUp = (message: string | null) => {
      if (cancelled) return;
      setError(message);
      setUrl({ pattern: null, rappel: null, etape: null });
    };
    load().then(
      (next) => {
        if (!next) return giveUp(wanted === RECALL ? null : "Ce pattern n'existe pas.");
        if (!cancelled) setSession(next);
      },
      () => giveUp("La séance n'a pas pu être préparée. Réessaie."),
    );
    return () => {
      cancelled = true;
      setSession(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `step` ne sert qu'à l'ouverture
  }, [wanted]);

  const open = (patternId: string) => {
    setError(null);
    setUrl({ pattern: patternId, rappel: null, etape: null }, "push");
  };
  const goHome = () => setUrl({ pattern: null, rappel: null, etape: null }, "push");

  if (wanted && session?.key === wanted) {
    if ("recall" in session) return <PatternRecall items={session.recall} onExit={goHome} onOpen={open} />;
    const { cards } = overview;
    const index = cards.findIndex(({ id }) => id === wanted);
    const following = [...cards.slice(index + 1), ...cards.slice(0, index)].find(({ stage }) => stage === 0) ?? cards[(index + 1) % cards.length];
    return (
      <PatternLesson
        key={wanted}
        lesson={session.lesson}
        initialStep={session.step}
        backLabel={back?.label ?? "Académie"}
        onExit={() => (back ? router.push(back.href) : goHome())}
        onNextPattern={() => open(following.id)}
      />
    );
  }
  if (wanted) {
    return (
      <p role="status" className="flex min-h-64 items-center justify-center gap-2 text-foreground-muted">
        <Loader2 aria-hidden="true" className="size-5 animate-spin" />
        Le coach prépare l&apos;échiquier…
      </p>
    );
  }
  return (
    <PatternHome overview={overview} error={error} openFamily={params.get("famille")} onOpen={open} onRecall={() => setUrl({ rappel: "1", pattern: null, etape: null }, "push")}>
      {children}
    </PatternHome>
  );
}
