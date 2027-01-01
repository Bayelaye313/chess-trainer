"use client";

/**
 * Le cours d'un pattern, chapitre par chapitre dans le lecteur de l'Académie ;
 * puis un champion l'a joué, tes parties l'ont eu, et une série du plus simple
 * à ton niveau.
 */
import { useCallback, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useUrlState } from "@/client/navigation/use-trail";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { CourseTreeViewer, type CourseTreeFocus } from "@/client/features/learn/course-tree-viewer";
import { readCoursePosition, saveReadingPosition } from "@/client/features/openings/course-position";
import { CoachSays } from "@/client/features/programme/coach-stage";
import { OwnGameStep } from "@/client/features/programme/own-game-step";
import type { PatternLessonPayload } from "@/core/patterns/types";
import { savePatternResult } from "@/server/actions/patterns";
import { PatternPuzzle, SeriesProgress, type PatternPuzzleResult } from "./pattern-puzzle";

const STEPS = [
  { id: "cours", label: "Le cours" },
  { id: "champion", label: "Un champion" },
  { id: "parties", label: "Tes parties" },
  { id: "serie", label: "La série" },
] as const;
type StepId = (typeof STEPS)[number]["id"];

interface PatternLessonProps {
  lesson: PatternLessonPayload;
  initialStep: string | null;
  backLabel: string;
  onExit: () => void;
  onNextPattern: () => void;
}

export function PatternLesson({ lesson, initialStep, backLabel, onExit, onNextPattern }: PatternLessonProps) {
  const { id: patternId, brief, course, champions, ownGames, series } = lesson;
  const steps = STEPS.filter(({ id }) => (id === "champion" ? champions.length > 0 : id === "parties" ? ownGames.length > 0 : true));
  const { setUrl } = useUrlState();
  const [current, setCurrent] = useState<StepId>(() => steps.find(({ id }) => id === initialStep)?.id ?? "cours");
  const goTo = (id: StepId) => {
    setCurrent(id);
    setUrl({ etape: id });
    window.scrollTo({ top: 0 });
  };
  const next = () => goTo(steps[steps.findIndex(({ id }) => id === current) + 1].id);

  return (
    <div className="space-y-5">
      <header className="space-y-3">
        <div className="flex items-center gap-1 sm:flex-wrap">
          <Button variant="ghost" onClick={onExit} aria-label={`Retour : ${backLabel}`} className="-ml-4 shrink-0">
            <ArrowLeft aria-hidden="true" />
            <span className="hidden sm:inline">{backLabel}</span>
          </Button>
          <h1 className="min-w-0 flex-1 font-display text-[22px] leading-tight font-extrabold tracking-tight sm:text-[34px]">{brief.titre}</h1>
        </div>
        <nav aria-label="Étapes du cours">
          <ol className="flex gap-1.5">
            {steps.map(({ id, label }, index) => (
              <li key={id} className={cx("min-w-0", id === current ? "flex-[2] sm:flex-1" : "flex-1")}>
                <button
                  type="button"
                  aria-current={id === current ? "step" : undefined}
                  aria-label={`Étape ${index + 1} : ${label}`}
                  onClick={() => goTo(id)}
                  className={cx(
                    "flex min-h-11 w-full items-center gap-1.5 border-t-4 pt-2 text-left text-sm transition-colors",
                    id === current ? "border-accent font-semibold text-foreground" : "border-border text-foreground-muted hover:text-foreground",
                  )}
                >
                  <span className="font-mono">{index + 1}</span>
                  <span className={cx("truncate", id !== current && "hidden sm:inline")}>{label}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </header>

      {current === "cours" && <CourseStep patternId={patternId} course={course} onDone={next} />}
      {current === "champion" && <ChampionStep champions={champions} question={brief.question} onDone={next} />}
      {current === "parties" && <OwnGameStep examples={ownGames} brief={brief} onDone={next} />}
      {current === "serie" && <SeriesStep lesson={lesson} items={series} onExit={onExit} onNextPattern={onNextPattern} />}
    </div>
  );
}

/** Reprend au chapitre où l'élève s'était arrêté (la leçon n'est jamais rendue par le serveur). */
function CourseStep({ patternId, course, onDone }: { patternId: string; course: PatternLessonPayload["course"]; onDone: () => void }) {
  const [initialFocus] = useState(() => readCoursePosition(`pattern:${patternId}`) ?? undefined);
  const remember = useCallback((position: CourseTreeFocus) => saveReadingPosition(`pattern:${patternId}`, position), [patternId]);
  return <CourseTreeViewer tree={course} initialFocus={initialFocus} onPositionChange={remember} onFinish={onDone} />;
}

function ChampionStep({ champions, question, onDone }: { champions: PatternLessonPayload["champions"]; question: string; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const moment = champions[index];
  const isLast = index + 1 === champions.length;
  return (
    <PatternPuzzle
      key={index}
      position={moment.position}
      caption={
        <div>
          <p className="font-display text-xl font-bold tracking-tight">{moment.titre}</p>
          <p className="text-sm text-foreground-muted">
            {moment.detail}
            {champions.length > 1 && ` · partie ${index + 1} sur ${champions.length}`}
          </p>
        </div>
      }
      prompt={
        <>
          {moment.vainqueur} a trouvé le seul coup qui gagne. {question}
        </>
      }
      solvedTitle={`Comme ${moment.vainqueur} !`}
      afterwards={!moment.isMate && moment.fini ? <p className="text-sm text-foreground-muted">Son adversaire a abandonné ici.</p> : null}
      nextLabel={isLast ? "Continuer" : "Autre partie"}
      onNext={() => (isLast ? onDone() : setIndex(index + 1))}
    />
  );
}

function SeriesStep({ lesson: { id, brief, isKnown }, items, onExit, onNextPattern }: { lesson: PatternLessonPayload; items: PatternLessonPayload["series"]; onExit: () => void; onNextPattern: () => void }) {
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<(boolean | null)[]>(() => items.map(() => null));
  const [failed, setFailed] = useState(false);

  const record = (result: PatternPuzzleResult) => {
    setResults((all) => all.map((value, i) => (i === index ? result.solved && !result.hinted : value)));
    savePatternResult({ patternId: id, puzzleId: items[index].puzzle_id, ...result }).then(() => setFailed(false), () => setFailed(true));
  };

  if (index === items.length) {
    const count = results.filter(Boolean).length;
    return (
      <div className="mx-auto max-w-[640px] space-y-4">
        <CoachSays tone="success" title={`${count} sur ${items.length} du premier coup.`}>
          <p>Ce qu&apos;il faut garder : {brief.reflexe}</p>
          <p>{isKnown ? "Le rappel te le remontrera au bon moment, sans te dire son nom." : "Demain, je te remontrerai ce pattern sans te dire son nom."}</p>
        </CoachSays>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={onNextPattern}>
            Pattern suivant
            <ArrowRight aria-hidden="true" />
          </Button>
          <Button onClick={onExit}>Retour à l&apos;Académie</Button>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <SeriesProgress label="Exercice" index={index} results={results} />
      {failed && (
        <p role="alert" className="text-sm text-danger">
          Le dernier résultat n&apos;a pas pu être enregistré. Vérifie ta connexion.
        </p>
      )}
      <PatternPuzzle key={items[index].puzzle_id} position={items[index]} prompt={brief.question} solvedTitle="Trouvé !" onResult={record} onNext={() => setIndex(index + 1)} />
    </div>
  );
}
