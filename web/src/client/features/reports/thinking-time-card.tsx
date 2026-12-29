import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { inSeconds } from "@/client/features/quick-decision/format";
import { THINKING_MIN_GAMES, type Faults, type LongThinks, type ThinkingTime } from "@/core/training/calm-position";
import { formatTimeControl } from "@/lib/time-control";

/** En dessous, un pourcentage de fautes ne veut rien dire. */
const MIN_FAULT_CASES = 30;
const count = (value: number) => value.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
const percent = ({ bad, total }: Faults) => `${Math.round((100 * bad) / total)}\u00a0%`;

function Row({ title, detail, player, opponent }: { title: string; detail: string; player: LongThinks; opponent: LongThinks }) {
  return (
    <li className="px-4 py-3">
      <p className="font-medium">{title}</p>
      <p className="text-sm text-foreground-muted">
        <span className="font-mono text-foreground">{inSeconds(player.seconds)}</span> par partie contre <span className="font-mono text-foreground">{inSeconds(opponent.seconds)}</span> pour tes adversaires · {count(player.count)} {player.count >= 2 ? "longues réflexions" : "longue réflexion"} contre {count(opponent.count)}
      </p>
      <p className="text-xs text-foreground-muted">{detail}</p>
    </li>
  );
}

/** « Réfléchis-tu au bon moment ? » (page Progrès). */
export function ThinkingTimeCard({ data }: { data: ThinkingTime | null }) {
  return (
    <section aria-labelledby="reflexion-titre">
      <h2 id="reflexion-titre" className="font-display text-xl font-bold tracking-tight">
        Réfléchis-tu au bon moment ?
      </h2>
      {data ? <Details data={data} /> : <p className="mt-0.5 text-sm text-foreground-muted">Il faut au moins {THINKING_MIN_GAMES} parties d&apos;une même cadence, avec la pendule, pour le dire.</p>}
    </section>
  );
}

function Details({ data: { calm, tense, calmFaults, isSlowerWhenCalm, games, timeControl, longSeconds, quickSeconds } }: { data: ThinkingTime }) {
  const { quick, long } = calmFaults;
  return (
    <>
      <p className="mt-0.5 text-sm text-foreground-muted">
        {isSlowerWhenCalm
          ? "Tu passes nettement plus de temps que tes adversaires dans des positions calmes, là où plusieurs coups se valent presque toujours."
          : "Dans les positions calmes, rien ne montre que tu passes plus de temps que tes adversaires."}
      </p>
      <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
        <Row title="Positions calmes" detail="il n'a rien pris, pas d'échec, aucune pièce en prise" {...calm} />
        <Row title="Positions tendues" detail="une prise, un échec ou une pièce en prise : là, réfléchir est souvent utile" {...tense} />
        {Math.min(quick.total, long.total) >= MIN_FAULT_CASES && (
          <li className="px-4 py-3">
            <p className="font-medium">Tes fautes dans les positions calmes</p>
            <p className="text-sm text-foreground-muted">
              <span className="font-mono text-foreground">{percent(quick)}</span> en moins de {inSeconds(quickSeconds)}, <span className="font-mono text-foreground">{percent(long)}</span> après plus de {inSeconds(longSeconds)}
            </p>
            <p className="text-xs text-foreground-muted">Tu réfléchis sans doute plus quand tu hésites : ça ne prouve pas que réfléchir fait rater.</p>
          </li>
        )}
      </ul>
      {isSlowerWhenCalm && <p className="mt-2 text-sm">Avant de te lancer dans une longue réflexion, vérifie : a-t-il pris quelque chose ? Suis-je en échec ? Une pièce est-elle en prise ? Trois fois non : joue un coup simple, qui ne laisse rien en prise, et garde ton temps.</p>}
      <p className="mt-2 text-xs text-foreground-muted">
        {games} parties en {formatTimeControl(timeControl)}, coups 6 à 15, réflexions de plus de {inSeconds(longSeconds)}. Vérifié au moteur sur 1&nbsp;728 positions calmes : au moins trois coups se valaient 9 fois sur 10.
      </p>
      <ButtonLink href="/entrainer/reflechir" className="mt-3">
        Réfléchir ou jouer ?
        <ArrowRight aria-hidden="true" />
      </ButtonLink>
    </>
  );
}
