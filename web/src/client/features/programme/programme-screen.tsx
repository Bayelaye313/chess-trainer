"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Loader2, Lock } from "lucide-react";
import { useUrlState } from "@/client/navigation/use-trail";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { Disclosure } from "@/components/ui/disclosure";
import { PageHeader } from "@/components/ui/page-header";
import { SectionSwitcher, TRAINING_SECTIONS } from "@/components/ui/section-switcher";
import type { ProgrammeOverview, ProgrammeSessionPayload } from "@/core/programme/dto";
import { startProgrammeSession } from "@/server/actions/programme";
import { CoachSays } from "./coach-stage";
import { ProgrammeSession } from "./programme-session";

/** Accueil du Programme : la leçon du jour, la semaine, et le reste replié. */
export function ProgrammeScreen({ overview }: { overview: ProgrammeOverview }) {
  const router = useRouter();
  const [session, setSession] = useState<ProgrammeSessionPayload | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Étape en cours gardée dans l'adresse (`?etape=`) : revenir d'une partie reprend la séance au même endroit.
  const { params, setUrl } = useUrlState();
  const etape = params.get("etape");
  const lastEtape = useRef(etape);
  useEffect(() => {
    if (lastEtape.current && !etape) {
      setSession(null);
      router.refresh();
    }
    lastEtape.current = etape;
  }, [etape, router]);

  const { today, semaine, jour, repetition, week, library, phases, inProgressSessionId } = overview;
  const start = () =>
    startTransition(async () => {
      setError(null);
      try {
        const payload = await startProgrammeSession();
        if (payload) {
          setSession(payload);
          if (!etape) setUrl({ etape: "debut" }, "push");
          return;
        }
        setError("Cette séance n'est pas encore disponible.");
      } catch {
        setError("La séance n'a pas pu être préparée. Réessaie.");
      }
      setUrl({ etape: null });
    });

  const resume = etape !== null && session === null && !pending && error === null;
  useEffect(() => {
    if (!resume) return;
    if (inProgressSessionId) start();
    else setUrl({ etape: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une reprise par ouverture
  }, [resume]);

  if (session && etape) return <ProgrammeSession payload={session} onExit={() => setUrl({ etape: null }, "push")} />;

  return (
    <div className="space-y-8">
      <div>
        <SectionSwitcher links={TRAINING_SECTIONS} label="Sections de S'entraîner" />
        <PageHeader title="Programme" description="Une leçon par jour avec le coach : il montre, tu joues." />

        <section aria-labelledby="seance-titre" className="space-y-4 rounded-lg border border-border bg-surface p-5 sm:p-6">
          <div>
            <p className="text-sm text-foreground-muted">
              Semaine {semaine}, jour {jour}
              {repetition > 0 && " · nouvelle tentative"}
            </p>
            <h2 id="seance-titre" className="font-display text-2xl font-bold tracking-tight">
              {!today ? "Séance à venir" : today.isReview ? "Révision de la semaine" : today.brief.titre}
            </h2>
          </div>
          {today && (
            <>
              <CoachSays>
                <p>{today.isReview ? "Pas de nouvelle leçon aujourd'hui. On vérifie ensemble ce que tu as retenu." : today.brief.idee}</p>
              </CoachSays>
              <Button variant="primary" data-primary-action onClick={start} disabled={pending} className="w-full sm:w-auto">
                {pending && <Loader2 aria-hidden="true" className="animate-spin" />}
                {pending ? "Le coach prépare l'échiquier…" : inProgressSessionId ? "Reprendre avec le coach" : "Commencer avec le coach"}
                {!pending && <ArrowRight aria-hidden="true" />}
              </Button>
            </>
          )}
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
        </section>
      </div>

      <section aria-labelledby="semaine-titre">
        <h2 id="semaine-titre" className="mb-2 font-display text-xl font-bold tracking-tight">
          Ta semaine
        </h2>
        <ol className="divide-y divide-border border-y border-border">
          {week.map((day) => (
            <li key={day.jour} aria-current={day.jour === jour ? "date" : undefined} className={cx("flex min-h-11 items-center gap-3 py-2", day.jour === jour ? "font-semibold" : "text-foreground-muted")}>
              <span className={cx("grid size-7 shrink-0 place-items-center rounded-full font-mono text-sm", day.jour === jour ? "bg-accent text-accent-foreground" : "bg-surface-muted")}>
                {day.done ? <Check aria-label="Terminé" className="size-4 text-success" /> : day.jour}
              </span>
              <span className="min-w-0 flex-1">{day.titre}</span>
              {day.jour === jour && <span className="text-sm">Aujourd&apos;hui</span>}
            </li>
          ))}
        </ol>
      </section>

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
        <Disclosure summary="Tout le parcours" meta="36 semaines" className="border-b">
          <ol className="space-y-3">
            {phases.map(({ index, titre, semaineDebut, semaineFin, status }) => (
              <li key={index} className={cx("flex items-start gap-3", status !== "en_cours" && "text-foreground-muted")}>
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center font-mono text-sm">
                  {status === "validee" ? <Check aria-label="Validée" className="size-4 text-success" /> : status === "verrouillee" ? <Lock aria-label="À débloquer" className="size-4" /> : index}
                </span>
                <span>
                  <span className={cx("block", status === "en_cours" && "font-semibold")}>{titre}</span>
                  <span className="block text-sm text-foreground-muted">
                    Semaines {semaineDebut} à {semaineFin}
                    {status === "en_cours" && " · en cours"}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </Disclosure>
      </div>
    </div>
  );
}
