import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { getProgressReport } from "@/server/queries/progress-report";
import { RETENTION_MIN } from "@/core/training/debrief";
import { CalendarDays, ListOrdered } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/disclosure";
import { EmptyState } from "@/components/ui/empty-state";
import { GetGamesActions } from "@/components/ui/get-games-actions";
import { PageHeader } from "@/components/ui/page-header";
import { OpeningPerformanceTable, PhaseAccuracy, ProgressStats, StrugglingOpeningBanner, TacticalMotifs } from "@/client/features/games/progress-overview";
import { CourseGamesCard } from "@/client/features/reports/course-games-card";
import { DefeatsCard } from "@/client/features/reports/defeats-card";
import { DiagnosisCard } from "@/client/features/reports/diagnosis-card";
import { EndgameProgressCard } from "@/client/features/reports/endgame-progress-card";
import { ErrorChainsCard } from "@/client/features/reports/error-chains-card";
import { ErrorTrendsCard } from "@/client/features/reports/error-trends-card";
import { IdeasCard } from "@/client/features/reports/ideas-card";
import { LatePointsCard } from "@/client/features/reports/late-points-card";
import { OpeningTimeCard } from "@/client/features/reports/opening-time-card";
import { OpportunityProgressCard } from "@/client/features/reports/opportunity-progress-card";
import { QueenEffectCard } from "@/client/features/reports/queen-effect-card";
import { QuietPunishmentCard } from "@/client/features/reports/quiet-punishment-card";
import { RetentionCard } from "@/client/features/reports/retention-card";
import { PointCostsCard } from "@/client/features/reports/point-costs-card";
import { PressureProgressCard } from "@/client/features/reports/pressure-progress-card";
import { parseProgressTab } from "@/client/features/reports/progress-tab";
import { ProgressTabs } from "@/client/features/reports/progress-tabs";
import { ThinkingTimeCard } from "@/client/features/reports/thinking-time-card";
import { TimePressureCard } from "@/client/features/reports/time-pressure-card";
import { TradeProgressCard } from "@/client/features/reports/trade-progress-card";
import { WarmUpCard } from "@/client/features/reports/warm-up-card";
import { ProgressQuestions } from "@/client/features/reports/pending-questions";
import { QualitySummaryTable } from "@/client/features/reports/quality-summary-table";

export const metadata: Metadata = { title: "Progrès" };
// De nouvelles parties s'analysent en continu : jamais figé au build.
export const dynamic = "force-dynamic";

const isNet = (verdict: string | null) => verdict === "better" || verdict === "worse";

/** Progrès : 3 chiffres, puis un onglet par question (mon jeu, la pendule, mes ouvertures). */
export default async function RapportPage({ searchParams }: { searchParams: Promise<{ onglet?: string | string[] }> }) {
  const { id: userId } = await requireUser();
  const { onglet } = await searchParams;
  const { overview, qualityTally, courseGames, trends, timing, pressure, opportunities, warmUp, openingTime, thinkingTime, diagnosis, defeats, chains, costs, objective, retention, punishments, ideas, endgames, queenEffect, queenTrades, trades, latePoints } = await getProgressReport(userId);

  return (
    <div className="mx-auto w-full max-w-[1100px] space-y-6">
      <PageHeader
        title="Progrès"
        description="Ce que disent tes parties analysées."
        className="pb-0"
        action={
          <>
            <ButtonLink href="/rapport/semaine">
              <CalendarDays aria-hidden="true" />
              Ta semaine
            </ButtonLink>
            {/* Les grands écrans ont déjà « Mes parties » dans le menu latéral. */}
            <ButtonLink href="/parties" className="xl:hidden">
              <ListOrdered aria-hidden="true" />
              Mes parties
            </ButtonLink>
          </>
        }
      />
      {overview.gamesAnalysed === 0 ? (
        <EmptyState title="Aucune partie analysée pour l'instant" action={<GetGamesActions play />}>
          Joue une partie ou lie ton compte Chess.com / Lichess dans les Réglages pour voir ton profil de progression.
        </EmptyState>
      ) : (
        <>
          <ProgressStats overview={overview} />
          <ProgressTabs
            initial={parseProgressTab(onglet)}
            panels={{
              jeu: (
                <>
                  <DiagnosisCard data={diagnosis} />
                  <PointCostsCard data={costs} objective={objective} />
                  <DefeatsCard data={defeats} />
                  <QualitySummaryTable tally={qualityTally} />
                  <div className="grid gap-8 md:grid-cols-2">
                    <PhaseAccuracy phaseAccuracy={overview.phaseAccuracy} />
                    <TacticalMotifs tacticalMotifs={overview.tacticalMotifs} />
                  </div>
                  <ProgressQuestions
                    questions={[
                      ...(ideas.length > 0 ? [{ id: "idees", isAnswered: ideas.some(({ status }) => status !== "learning"), card: <IdeasCard ideas={ideas} /> }] : []),
                      ...(endgames.measures[0].before.total > 0 ? [{ id: "finales", isAnswered: isNet(endgames.measures[0].verdict), card: <EndgameProgressCard data={endgames} /> }] : []),
                      { id: "dames", isAnswered: queenEffect !== null && queenEffect.verdict !== "even", card: <QueenEffectCard effect={queenEffect} trades={queenTrades} /> },
                      ...(trades.measures.some(({ before }) => before.total > 0) ? [{ id: "echanges", isAnswered: trades.measures.some(({ verdict }) => isNet(verdict)), card: <TradeProgressCard data={trades} /> }] : []),
                      { id: "enchainement", isAnswered: chains.verdict === "chains", card: <ErrorChainsCard data={chains} /> },
                      { id: "coups-calmes", isAnswered: isNet(punishments.progress.measures[0].verdict), card: <QuietPunishmentCard data={punishments} /> },
                      { id: "tendances", isAnswered: trends.trends.some(({ verdict }) => verdict === "improving" || verdict === "worsening"), card: <ErrorTrendsCard data={trends} /> },
                      { id: "occasions", isAnswered: isNet(opportunities.measures[0].verdict), card: <OpportunityProgressCard data={opportunities} /> },
                      { id: "echauffement", isAnswered: isNet(warmUp.verdict), card: <WarmUpCard data={warmUp} /> },
                      ...(retention.missed > 0 ? [{ id: "memoire", isAnswered: retention.first.total >= RETENTION_MIN, card: <RetentionCard data={retention} /> }] : []),
                    ]}
                  />
                </>
              ),
              pendule: (
                <>
                  <TimePressureCard data={timing} />
                  <ProgressQuestions
                    questions={[
                      { id: "reflexion", isAnswered: thinkingTime?.isSlowerWhenCalm ?? false, card: <ThinkingTimeCard data={thinkingTime} /> },
                      ...(openingTime.progress
                        ? [{ id: "ouverture", isAnswered: isNet(openingTime.progress.lag.verdict) || isNet(openingTime.progress.loss.verdict), card: <OpeningTimeCard data={openingTime} /> }]
                        : []),
                      ...(latePoints.before.games > 0 ? [{ id: "fins", isAnswered: latePoints.isLeaking || isNet(latePoints.verdict), card: <LatePointsCard data={latePoints} /> }] : []),
                      { id: "reprises", isAnswered: pressure.measures.some(({ verdict }) => isNet(verdict)), card: <PressureProgressCard data={pressure} /> },
                    ]}
                  />
                </>
              ),
              ouvertures: (
                <>
                  <StrugglingOpeningBanner opening={overview.strugglingOpening} />
                  <CourseGamesCard rows={courseGames} />
                  <Disclosure summary="Toutes mes ouvertures en chiffres" meta={overview.openingPerformance.length} className="border-b">
                    <OpeningPerformanceTable openingPerformance={overview.openingPerformance} />
                  </Disclosure>
                </>
              ),
            }}
          />
        </>
      )}
    </div>
  );
}
