"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionSwitcher, TRAINING_SECTIONS } from "@/components/ui/section-switcher";
import { EsportHeader } from "@/components/ui/esport-page";
import { startProgrammeSession } from "@/server/actions/programme";
import type { ProgrammeOverview, ProgrammeSessionPayload } from "@/core/programme/dto";
import { QUARTER_LABEL } from "@/core/programme/metaphors";
import { ProgrammeSession } from "./programme-session";

/** Accueil du Programme 1000 Heures : où j'en suis, la semaine, la bibliothèque du palais, et la séance du jour. */
export function ProgrammeScreen({ overview }: { overview: ProgrammeOverview }) {
  const router = useRouter();
  const [session, setSession] = useState<ProgrammeSessionPayload | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (session) {
    return (
      <ProgrammeSession
        payload={session}
        onExit={() => {
          setSession(null);
          router.refresh();
        }}
      />
    );
  }

  const pct = (v: number | null) => (v === null ? "—" : `${Math.round(v * 100)} %`);
  const start = () =>
    startTransition(async () => {
      try {
        const payload = await startProgrammeSession();
        if (payload) setSession(payload);
        else setError("Ce jour n'est pas encore généré.");
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    });

  return (
    <div className="space-y-6">
      <SectionSwitcher links={TRAINING_SECTIONS} label="Sections de S'entraîner" />
      <EsportHeader eyebrow={`Phase ${overview.phases.find((p) => p.status === "en_cours")?.index ?? overview.phaseId} · ${overview.phaseTitre}`} title="Programme 1000 Heures">
        Un plan intensif : 36 semaines, 7 jours sur 7, 4 h par jour. Une seule séance à lancer chaque jour, tout est préparé.
      </EsportHeader>

      <section className="rounded-lg border border-border bg-surface p-5">
        {overview.contentMissing ? (
          <div className="space-y-2 text-sm">
            <p className="font-semibold">La semaine {overview.semaine} n&apos;est pas encore générée.</p>
            <p className="text-foreground-muted">
              Le contenu se produit phase par phase avec puzzles Lichess vérifiés par Stockfish :{" "}
              <code className="font-mono">npm run programme:generate -- {overview.phases.find((p) => overview.semaine >= p.semaineDebut && overview.semaine <= p.semaineFin)?.index ?? "?"}</code>
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-mono font-semibold uppercase tracking-wide text-foreground-muted">Aujourd&apos;hui</p>
              <h2 className="text-xl font-semibold">{overview.today?.theme_metaphore}</h2>
              <p className="text-sm text-foreground-muted">{overview.today?.concept_echiquéen}</p>
            </div>
            <Button variant="primary" data-primary-action onClick={start} disabled={pending} className="w-full sm:w-auto">
              {pending ? "Préparation…" : overview.inProgressSessionId ? "Reprendre la séance" : "Commencer la séance (4 h)"}
            </Button>
          </div>
        )}
        {error && <p className="mt-2 text-sm text-blunder">{error}</p>}
      </section>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Tile label="Position" value={`Sem. ${overview.semaine} · J${overview.jour}`} hint={overview.repetition > 0 ? `semaine rejouée ×${overview.repetition}` : "sur 36 semaines"} />
        <Tile label="Difficulté des puzzles du jour" value={overview.today ? `~${overview.today.elo_cible + overview.ratingOffset}` : "—"} hint={`décalage adaptatif ${overview.ratingOffset >= 0 ? "+" : ""}${overview.ratingOffset}`} />
        <Tile label="Réussite glissante" value={pct(overview.stats.rollingSuccess)} hint="10 dernières séances" />
        <Tile label="Heures" value={`${overview.stats.hoursDone} / 1000`} hint={`${overview.stats.completedSessions} séances`} />
        <Tile label="Elo actuel" value={overview.stats.currentElo ? String(overview.stats.currentElo) : "—"} hint="dernière partie importée" />
      </div>

      <section>
        <h3 className="mb-2 text-sm font-semibold font-mono font-semibold uppercase tracking-wide text-foreground-muted">Les 5 phases</h3>
        <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {overview.phases.map((p) => (
            <li
              key={p.index}
              className={`rounded-md border p-3 text-xs ${p.status === "en_cours" ? "border-accent bg-accent/6 ring-1 ring-accent" : p.status === "validee" ? "border-border bg-surface" : "border-border bg-surface-muted"}`}
            >
              <p className="flex items-center gap-1 font-mono text-foreground-muted">
                {p.status === "verrouillee" && <Lock aria-hidden="true" className="size-3.5 shrink-0" />}
                {p.status === "validee" && <Check aria-hidden="true" className="size-3.5 shrink-0" />}
                Phase {p.index} · {p.status === "validee" ? "validée" : p.status === "en_cours" ? "en cours" : "verrouillée"}
              </p>
              <p className="mt-0.5 text-sm font-semibold">{p.titre}</p>
              <p className="text-foreground-muted">
                difficulté des puzzles ~{p.eloDebut} à ~{p.eloFin} · S{p.semaineDebut}–S{p.semaineFin}
              </p>
              <p className="text-foreground-muted">
                {p.joursGeneres === 0 ? "contenu à générer" : `${p.joursGeneres} / ${(p.semaineFin - p.semaineDebut + 1) * 7} jours générés`}
              </p>
            </li>
          ))}
        </ol>
        <p className="mt-1 text-xs text-foreground-muted">
          Une phase se débloque au jour 7 de la dernière semaine de la précédente : test de rétention réussi et réussite complète de la semaine au-dessus du seuil.
        </p>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold font-mono font-semibold uppercase tracking-wide text-foreground-muted">Semaine {overview.semaine}</h3>
        <ol className="grid gap-2 sm:grid-cols-3 xl:grid-cols-7">
          {overview.week.map((d) => (
            <li
              key={d.jour}
              className={`rounded-md border p-2 text-xs ${d.jour === overview.jour ? "border-accent" : "border-border"} ${d.done ? "bg-surface-muted" : "bg-surface"}`}
            >
              <p className="font-mono text-foreground-muted">
                J{d.jour} {d.done ? "✓" : ""}
              </p>
              <p className="text-sm font-semibold">{d.concept || d.theme}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold font-mono font-semibold uppercase tracking-wide text-foreground-muted">Mon palais de mémoire</h3>
        {overview.library.length === 0 ? (
          <p className="text-sm text-foreground-muted">Aucun lieu visité pour l&apos;instant : la Cathédrale t&apos;attend.</p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {overview.library.map((m) => (
              <li key={m.id} className="rounded-md border border-border bg-surface p-3 text-sm">
                <p className="text-xs text-foreground-muted">
                  {QUARTER_LABEL[m.quartier]} · {m.firstDayKey} · {m.visits} visite{m.visits > 1 ? "s" : ""}
                </p>
                <p className="font-semibold">{m.nom}</p>
                <p className="text-xs text-foreground-muted">{m.concept}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Tile({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <p className="text-xs font-mono font-semibold uppercase tracking-wide text-foreground-muted">{label}</p>
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-foreground-muted">{hint}</p>
    </div>
  );
}
