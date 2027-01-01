"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Flame, Loader2, MapPin, RotateCcw } from "lucide-react";
import { useUrlState } from "@/client/navigation/use-trail";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { Disclosure } from "@/components/ui/disclosure";
import { PageHeader } from "@/components/ui/page-header";
import { SectionSwitcher, TRAINING_SECTIONS } from "@/components/ui/section-switcher";
import { RETRY_KEY, type ProgrammeOverview, type ProgrammeSessionPayload } from "@/core/programme/dto";
import { dayKey } from "@/core/programme/types";
import { chooseProgrammeStage, startProgrammeSession } from "@/server/actions/programme";
import { CoachSays } from "./coach-stage";
import { LessonStars } from "./lesson-stars";
import { LivingBoard } from "./living-board";
import { ProgrammePath } from "./programme-path";
import { ProgrammeSession } from "./programme-session";

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? "s" : ""}`;

/** Accueil du Programme : la leçon du jour, ce que réclament les parties du joueur, puis tout le parcours. */
export function ProgrammeScreen({ overview }: { overview: ProgrammeOverview }) {
  const router = useRouter();
  const [session, setSession] = useState<{ payload: ProgrammeSessionPayload; step: string | null } | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Étape et leçon gardées dans l'adresse (`?etape=`, `?lecon=`) : revenir d'une partie reprend la séance au même endroit.
  const { params, setUrl } = useUrlState();
  const etape = params.get("etape");
  const lecon = params.get("lecon");

  // La séance finie ou quittée a changé la progression : l'accueil se relit.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (session && etape) wasOpen.current = true;
    else if (wasOpen.current) {
      wasOpen.current = false;
      setSession(null);
      router.refresh();
    }
  }, [session, etape, router]);

  const { today, semaine, jour, repetition, week, library, phases, inProgressSessionId, openKeys, preview, level, needs, retryCount, stats, phaseTitre } = overview;
  const todayKey = dayKey(semaine, jour);

  /** Une seule ouverture à la fois : la seconde rouvrirait la séance que l'élève vient de quitter. */
  const opening = useRef(false);

  /** `key` absent : la leçon du jour. */
  const start = (key?: string, at?: string) => {
    if (opening.current) return;
    opening.current = true;
    startTransition(async () => {
      setError(null);
      try {
        const next = await startProgrammeSession(key);
        if (next) {
          setSession({ payload: next, step: at ?? null });
          setUrl({ etape: at ?? "debut", lecon: key ?? null }, at ? "replace" : "push");
          return;
        }
        setError("Cette séance n'est pas encore disponible.");
      } catch {
        setError("La séance n'a pas pu être préparée. Réessaie.");
      } finally {
        opening.current = false;
      }
      setUrl({ etape: null, lecon: null });
    });
  };

  const move = (index: number) =>
    startTransition(async () => {
      setError(null);
      try {
        await chooseProgrammeStage(index);
        router.refresh();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        setError("Ton parcours n'a pas pu être déplacé. Réessaie.");
      }
    });

  const resume = etape !== null && session === null && !pending && error === null;
  useEffect(() => {
    if (!resume) return;
    if (lecon ? openKeys.includes(lecon) : inProgressSessionId) start(lecon ?? undefined, etape ?? undefined);
    else setUrl({ etape: null, lecon: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une reprise par ouverture
  }, [resume]);

  const exit = () => setUrl({ etape: null, lecon: null }, "push");
  if (session && etape) return <ProgrammeSession key={session.payload.sessionId} payload={session.payload} initialStep={session.step} onExit={exit} onNextLesson={() => start()} />;

  const current = phases.find(({ status }) => status === "en_cours")!;
  const suggested = level && stats.completedSessions === 0 && level.phaseIndex > current.index ? phases.find(({ index }) => index === level.phaseIndex)! : null;

  return (
    <div className="space-y-10">
      <div>
        <SectionSwitcher links={TRAINING_SECTIONS} label="Sections de S'entraîner" />
        <PageHeader title="Programme" description="Une leçon avec le coach : il montre, tu joues, puis tu l'affrontes." />

        {error && (
          <p role="alert" className="mb-4 text-sm text-danger">
            {error}
          </p>
        )}

        {suggested && level && (
          <section aria-label="Ton point de départ" className="mb-4 space-y-3 rounded-lg border border-accent bg-accent/8 p-5">
            <p className="text-lg font-semibold">
              Tu joues autour de <span className="font-mono">{level.rating}</span> : le début serait trop facile pour toi.
            </p>
            <p className="text-foreground-muted">
              Je te propose de commencer à l&apos;étape {suggested.index}, «&nbsp;{suggested.titre}&nbsp;». Les autres restent ouvertes, tu y reviens quand tu veux.
            </p>
            <Button variant="primary" onClick={() => move(suggested.index)} disabled={pending}>
              {pending ? <Loader2 aria-hidden="true" className="animate-spin" /> : <MapPin aria-hidden="true" />}
              Commencer à l&apos;étape {suggested.index}
            </Button>
          </section>
        )}

        <section aria-labelledby="seance-titre" className={cx("grid gap-6 rounded-lg border border-border bg-surface p-5 sm:p-6", preview && "lg:grid-cols-[minmax(0,1fr)_340px] lg:items-center lg:gap-10")}>
          <div className="space-y-4">
            <div>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-foreground-muted">
                <span>
                  Étape {current.index} · {phaseTitre}
                </span>
                {stats.streak > 0 && (
                  <span className="inline-flex items-center gap-1 font-medium text-foreground">
                    <Flame aria-hidden="true" className="size-4 text-accent" />
                    {plural(stats.streak, "jour")} de suite
                  </span>
                )}
              </p>
              <h2 id="seance-titre" className="font-display text-3xl font-extrabold tracking-tight">
                {!today ? "Séance à venir" : today.isReview ? "Révision de la semaine" : today.brief.titre}
              </h2>
              <p className="text-sm text-foreground-muted">
                Semaine {semaine}, jour {jour}
                {repetition > 0 && " · nouvelle tentative"}
              </p>
            </div>
            {today && (
              <>
                <CoachSays>
                  <p>{today.isReview ? "Pas de nouvelle leçon aujourd'hui. On vérifie ensemble ce que tu as retenu." : today.brief.idee}</p>
                </CoachSays>
                <Button variant={suggested ? "secondary" : "primary"} data-primary-action={suggested ? undefined : true} onClick={() => start()} disabled={pending} className="w-full sm:w-auto">
                  {pending && <Loader2 aria-hidden="true" className="animate-spin" />}
                  {pending ? "Le coach prépare l'échiquier…" : inProgressSessionId ? "Reprendre avec le coach" : "Commencer avec le coach"}
                  {!pending && <ArrowRight aria-hidden="true" />}
                </Button>
              </>
            )}
          </div>
          {preview && (
            <div className="mx-auto w-full max-w-[340px]">
              <LivingBoard key={preview.fen} fen={preview.fen} line={preview.line} />
            </div>
          )}
        </section>
      </div>

      <section aria-labelledby="semaine-titre">
        <h2 id="semaine-titre" className="mb-3 font-display text-xl font-bold tracking-tight">
          Ta semaine
        </h2>
        <ol className="flex snap-x gap-2 overflow-x-auto p-1 lg:grid lg:grid-cols-7 [scrollbar-width:none]">
          {week.map(({ key, jour: day, titre, stars, done }) => {
            const isToday = key === todayKey;
            return (
              <li key={key} className="flex w-32 shrink-0 snap-start lg:w-auto">
                <button
                  type="button"
                  disabled={pending}
                  aria-current={isToday ? "step" : undefined}
                  onClick={() => start(isToday ? undefined : key)}
                  className={cx(
                    "flex w-full flex-col items-center gap-2 rounded-lg border px-2 py-3 text-center text-sm transition-colors",
                    isToday ? "border-accent bg-accent/8 font-semibold" : "border-border bg-surface hover:bg-surface-muted",
                  )}
                >
                  <span className={cx("grid size-9 place-items-center rounded-full font-mono", done ? "bg-success text-white" : isToday ? "bg-accent text-accent-foreground" : "bg-surface-muted")}>
                    {done ? <Check aria-label="Terminée" className="size-5" /> : day}
                  </span>
                  <span className="flex flex-1 items-center">{titre}</span>
                  <LessonStars stars={stars} />
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {needs.length > 0 && (
        <section aria-labelledby="besoins-titre">
          <h2 id="besoins-titre" className="font-display text-xl font-bold tracking-tight">
            Ce que tes parties réclament
          </h2>
          <p className="mt-0.5 text-sm text-foreground-muted">Le bon coup était là, et tu as joué autre chose. Tu commenceras par tes propres positions.</p>
          <ul className="mt-3 grid gap-3 md:grid-cols-3">
            {needs.map(({ key, brief, games }) => (
              <li key={key} className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
                <div className="flex-1">
                  <h3 className="font-semibold">{brief.titre}</h3>
                  <p className="text-sm text-foreground-muted">
                    Manqué dans <span className="font-mono text-foreground">{games}</span> de tes parties
                  </p>
                  <p className="mt-2 text-sm text-pretty">{brief.question}</p>
                </div>
                <Button onClick={() => start(key)} disabled={pending} aria-label={`Travailler : ${brief.titre}`}>
                  Travailler ça
                  <ArrowRight aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {retryCount > 0 && (
        <section aria-labelledby="refaire-titre" className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-surface p-5">
          <div className="min-w-0">
            <h2 id="refaire-titre" className="font-display text-xl font-bold tracking-tight">
              À refaire
            </h2>
            <p className="text-sm text-foreground-muted">{retryCount === 1 ? "1 exercice raté t'attend." : `${retryCount} exercices ratés t'attendent.`} Réussi sans indice, un exercice sort de la liste.</p>
          </div>
          <Button onClick={() => start(RETRY_KEY)} disabled={pending}>
            <RotateCcw aria-hidden="true" />
            Prendre ma revanche
          </Button>
        </section>
      )}

      <div>
        {library.length > 0 && (
          <Disclosure summary="Tes réflexes appris" meta={library.length}>
            <dl className="space-y-3">
              {library.map(({ id, brief }) => (
                <div key={id}>
                  <dt className="font-medium">{brief.titre}</dt>
                  <dd className="text-foreground-muted">{brief.reflexe}</dd>
                </div>
              ))}
            </dl>
          </Disclosure>
        )}
        <Disclosure summary="Tout le parcours : choisis ta leçon" meta={`${phases.reduce((sum, { lessons }) => sum + lessons.length, 0)} leçons`} className="border-b">
          <ProgrammePath key={current.index} stages={phases} todayKey={todayKey} disabled={pending} onStart={(key) => start(key === todayKey ? undefined : key)} onMove={move} />
        </Disclosure>
      </div>
    </div>
  );
}
