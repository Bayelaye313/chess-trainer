import { BookOpen } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import type { OpeningGameReport } from "@/server/queries/opening-report";

/** Perte (chances de gain, sur 100) qu'un joueur ne sent pas. */
const SMALL_LOSS = 3;
/** En dessous, ses parties en ligne ne donnent pas un repère. */
const ONLINE_MIN_GAMES = 10;

const San = ({ children }: { children: string }) => <span className="font-mono font-semibold">{children}</span>;

const moveNumber = (ply: number) => Math.floor(ply / 2) + 1;
const percent = (loss: number) => `${Math.round(loss)} % de chances de gain`;

function Expected({ expected }: { expected: readonly string[] }) {
  return expected.map((san, index) => (
    <span key={san}>
      {index > 0 && (index === expected.length - 1 ? " ou " : ", ")}
      <San>{san}</San>
    </span>
  ));
}

function Exit({ report: { endedBy, exitSan, ply, expected } }: { report: OpeningGameReport }) {
  if (endedBy === "theory") return <p>La théorie a été suivie jusqu&apos;au bout, au coup {moveNumber(Math.max(0, ply - 1))}.</p>;
  if (endedBy === "game" || !exitSan) return <p>La partie s&apos;est arrêtée avant la fin de la théorie.</p>;
  return (
    <p>
      {endedBy === "player" ? "Tu es sorti" : "Ton adversaire est sorti"} de la théorie au coup {moveNumber(ply)}, avec <San>{exitSan}</San>. Elle jouait <Expected expected={expected} />.
    </p>
  );
}

function Judged({ report: { endedBy, judged } }: { report: OpeningGameReport }) {
  if (!judged) return null;
  const isSmall = judged.loss < SMALL_LOSS;
  if (endedBy === "player") return <p>{isSmall ? "Ce coup ne t'a presque rien coûté : il est jouable." : `Ce coup t'a coûté ${percent(judged.loss)}.`}</p>;
  return isSmall ? (
    <p>
      Tu as bien répondu, avec <San>{judged.san}</San>.
    </p>
  ) : (
    <p>
      Ta réponse <San>{judged.san}</San> t&apos;a coûté {percent(judged.loss)}.
      {judged.bestSan && judged.bestSan !== judged.san && (
        <>
          {" "}
          Le meilleur coup était <San>{judged.bestSan}</San>.
        </>
      )}
    </p>
  );
}

function compare(known: number, previous: readonly number[]): string {
  if (previous.length === 0) return "Première partie terminée dans cette ouverture : elle servira de repère.";
  const best = Math.max(...previous);
  const last = `La fois d'avant : ${previous[0]}.`;
  return known > best ? `${last} C'est ton record.` : `${last} Ton record : ${best}.`;
}

/** Après la partie : où l'ouverture s'est arrêtée, ce que la suite a coûté, et les parties d'avant. */
export function OpeningReportCard({ report }: { report: OpeningGameReport }) {
  const { knownMoves, previous, hasTakenBack, after, online, openingId } = report;
  return (
    <section aria-labelledby="bilan-ouverture" className="border-b border-border pb-5 text-sm">
      <h2 id="bilan-ouverture" className="flex items-center gap-2 font-display text-lg font-semibold">
        <BookOpen aria-hidden="true" className="size-5 text-book" />
        Bilan de l&apos;ouverture
      </h2>
      <div className="mt-2 space-y-1.5">
        <Exit report={report} />
        <Judged report={report} />
        {after && <p>{after.loss < SMALL_LOSS ? `Ensuite, tu n'as presque rien perdu sur tes ${after.moves} coups suivants.` : `Ensuite, tes ${after.moves} coups suivants t'ont coûté ${percent(after.loss)}.`}</p>}
      </div>
      <p className="mt-3">
        <span className="font-mono text-2xl font-medium">{knownMoves}</span> <span className="text-foreground-muted">{knownMoves > 1 ? "coups théoriques joués" : "coup théorique joué"}</span>
      </p>
      <p className="text-foreground-muted">{compare(knownMoves, previous)}</p>
      {hasTakenBack && <p className="mt-1 text-foreground-muted">Compté jusqu&apos;à ton premier écart, même si tu as repris ce coup.</p>}
      {online.games >= ONLINE_MIN_GAMES && (
        <p className="mt-1 text-foreground-muted">
          En ligne, tu es sorti le premier dans {online.exits} de tes {online.games} parties ici.
        </p>
      )}
      <ButtonLink href={`/ouvertures/${openingId}?onglet=drill`} variant="secondary" className="mt-4">
        Retravailler l&apos;ouverture
      </ButtonLink>
    </section>
  );
}
