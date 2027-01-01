import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { after } from "next/server";
import type { ReactNode } from "react";
import { DayStepHeader } from "@/client/features/day-session/day-step-header";
import { DaySessionProvider, SeriesEnd } from "@/client/features/day-session/series-end";
import { dayStepHref, dayStepText } from "@/client/features/day-session/step-text";
import { DebriefScreen } from "@/client/features/debrief/debrief-screen";
import { EndgameScreen } from "@/client/features/endgames/endgame-screen";
import { ErrorSession } from "@/client/features/home/error-session";
import { LimitDamageScreen } from "@/client/features/limit-damage/limit-damage-screen";
import { OpportunityScreen } from "@/client/features/opportunities/opportunity-screen";
import { COST_TEXT } from "@/client/features/reports/cost-text";
import { SafeMoveScreen } from "@/client/features/safe-move/safe-move-screen";
import { SprintScreen } from "@/client/features/sprint/sprint-screen";
import { TradeChoiceScreen } from "@/client/features/trade-choice/trade-choice-screen";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { nextDayStep, OBJECTIVE_SERIES, SPRINTS_PER_DAY, type DayStep } from "@/core/training/day-session";
import { DEBRIEF_MOMENTS } from "@/core/training/debrief";
import type { ObjectiveId } from "@/core/training/objective";
import { requireUser } from "@/server/auth/session";
import { getDaySession, type DaySession } from "@/server/queries/day-session";
import { getDebriefPositions } from "@/server/queries/debrief";
import { prepareFaultRepeat } from "@/server/queries/fault-repeat";
import { drawHoldPositions } from "@/server/queries/limit-damage";
import { drawOpportunities, loadOpportunityReport } from "@/server/queries/opportunities";
import { drawSafeMoves } from "@/server/queries/safe-move";
import { drawSprintPositions } from "@/server/queries/sprint";

export const metadata: Metadata = { title: "Séance du jour" };
// L'avancement change à chaque réponse.
export const dynamic = "force-dynamic";

const NOTHING = (
  <EmptyState title="Rien de plus à faire ici" action={<SeriesEnd />}>
    Cette étape est vide pour l&apos;instant.
  </EmptyState>
);

async function objectiveExercise(userId: string, id: ObjectiveId | null, left: number): Promise<ReactNode> {
  if (!id || id === "flag") return null;
  // Série finie, puis page rafraîchie : l'écran en cours doit rester, donc jamais de série vide.
  const size = left || OBJECTIVE_SERIES[id];
  if (id === "big_error") {
    const positions = await drawSafeMoves(userId, size);
    return positions.length > 0 && <SafeMoveScreen initialPositions={positions} />;
  }
  if (id === "chained") {
    const positions = await drawHoldPositions(userId, size);
    return positions.length > 0 && <LimitDamageScreen initialPositions={positions} />;
  }
  const [positions, report] = await Promise.all([drawOpportunities(userId, size), loadOpportunityReport(userId)]);
  return positions.length > 0 && <OpportunityScreen initialPositions={positions} initialReport={report} />;
}

async function stepScreen(userId: string, { id, done, left }: DayStep, { objective, recalls, trades, endgame }: DaySession): Promise<ReactNode> {
  const objectiveId = objective.current?.id ?? null;
  if (id === "debrief" || id === "rappels") after(() => prepareFaultRepeat(userId));
  if (id === "debrief") return <DebriefScreen initialPositions={(await getDebriefPositions(userId, objectiveId)).slice(0, left || DEBRIEF_MOMENTS)} empty={NOTHING} />;
  if (id === "rappels") return <DebriefScreen isRecall initialPositions={recalls.slice(0, left || DEBRIEF_MOMENTS)} empty={NOTHING} />;
  if (id === "objectif") return (await objectiveExercise(userId, objectiveId, left)) || NOTHING;
  if (id === "sprint") {
    const positions = await drawSprintPositions(userId, left || SPRINTS_PER_DAY);
    return positions.length > 0 ? <SprintScreen initialPositions={positions} /> : NOTHING;
  }
  if (id === "echanges") {
    const todo = trades.filter(({ doneAt }) => !doneAt).slice(0, left);
    return trades.length > 0 ? <TradeChoiceScreen initialPositions={(todo.length > 0 ? todo : trades).map(({ position }) => position)} /> : NOTHING;
  }
  if (id === "finale") return endgame ? <EndgameScreen positions={[endgame.position]} /> : NOTHING;
  return <ErrorSession total={done + left} initialDone={done} />;
}

/**
 * La séance du jour, une étape à la fois (`?etape=`). Sans étape : la première
 * qui n'est pas finie. S'arrêter ne perd rien, chaque réponse est enregistrée.
 */
export default async function SeancePage({ searchParams }: { searchParams: Promise<{ etape?: string | string[] }> }) {
  const { id: userId } = await requireUser();
  const { etape } = await searchParams;
  const session = await getDaySession(userId);
  const { steps, minutesLeft, allMinutesLeft } = session;
  if (steps.length === 0) redirect("/");

  const objective = session.objective.current?.id ?? null;
  // Son exercice est une partie : elle vient après la séance.
  const play = objective === "flag" ? COST_TEXT.flag.exercise : { href: "/jouer", label: "Jouer une partie" };
  const hasMore = allMinutesLeft > minutesLeft;
  const current = steps.find(({ id }) => id === etape);
  const next = nextDayStep(steps, current?.id);
  if (!current) {
    if (next) redirect(dayStepHref(next.id));
    return (
      <div className="mx-auto w-full max-w-[1200px]">
        <PageHeader title="Séance du jour" description={hasMore ? "Le temps que tu avais est bien employé." : "Tout est fait pour aujourd'hui. La suite se joue dans tes parties."} />
        <DaySessionProvider next={null} play={play} hasMore={hasMore}>
          <SeriesEnd />
        </DaySessionProvider>
      </div>
    );
  }
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      {/* D'une étape à l'autre, l'écran repart de zéro. */}
      <DaySessionProvider key={current.id} next={next && { href: dayStepHref(next.id), label: dayStepText(next.id, objective).title }} play={play} hasMore={hasMore}>
        <DayStepHeader steps={steps} current={current} objective={objective} />
        {await stepScreen(userId, current, session)}
      </DaySessionProvider>
    </div>
  );
}
