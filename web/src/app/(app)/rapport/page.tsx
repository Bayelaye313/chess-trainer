import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { RETENTION_MIN } from "@/core/training/debrief";
import { CalendarDays, ListOrdered } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/disclosure";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { OpeningPerformanceTable, PhaseAccuracy, ProgressStats, StrugglingOpeningBanner, TacticalMotifs } from "@/client/features/games/progress-overview";
import { CourseGamesCard } from "@/client/features/reports/course-games-card";
import { DefeatsCard } from "@/client/features/reports/defeats-card";
import { DiagnosisCard } from "@/client/features/reports/diagnosis-card";
import { EndgameProgressCard } from "@/client/features/reports/endgame-progress-card";
import { ErrorChainsCard } from "@/client/features/reports/error-chains-card";
import { ErrorTrendsCard } from "@/client/features/reports/error-trends-card";
import { IdeasCard } from "@/client/features/reports/ideas-card";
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
import { getCourseGamesOverview } from "@/server/queries/course-games";
import { getDefeats } from "@/server/queries/defeats";
import { getDiagnosis } from "@/server/queries/diagnosis";
import { getErrorChains } from "@/server/queries/error-chains";
import { getQueenEffect, listFreeQueenTrades } from "@/server/queries/queen-effect";
import { getQuietPunishments } from "@/server/queries/quiet-punishment";
import { getErrorTrends } from "@/server/queries/error-trends";
import { getOpportunityProgress } from "@/server/queries/opportunities";
import { getRetention } from "@/server/queries/debrief";
import { getIdeaProgress } from "@/server/queries/idea-test";
import { getObjectiveState } from "@/server/queries/objective";
import { getPointCosts } from "@/server/queries/point-costs";
import { getPressureProgress } from "@/server/queries/pressure-progress";
import { getMoveQualityTally, getPlayerProgress } from "@/server/queries/progress";
import { getOpeningTimeProgress } from "@/server/queries/quick-decision";
import { getThinkingTime } from "@/server/queries/thinking-time";
import { getTimePressure } from "@/server/queries/time-pressure";
import { getTradeProgress } from "@/server/queries/trade-choice";
import { getWarmUpEffect } from "@/server/queries/warm-up";
import { getEndgameProgress } from "@/server/queries/winning-endgames";

export const metadata: Metadata = { title: "Progrès" };
// De nouvelles parties s'analysent en continu : lu à chaque requête.
export const dynamic = "force-dynamic";

const isNet = (verdict: string | null) => verdict === "better" || verdict === "worse";

/** Progrès : 3 chiffres, puis un onglet par question (mon jeu, la pendule, mes ouvertures). */
export default async function RapportPage({ searchParams }: { searchParams: Promise<{ onglet?: string | string[] }> }) {
  const { id: userId } = await requireUser();
  const { onglet } = await searchParams;
  const [overview, qualityTally, courseGames, trends, timing, pressure, opportunities, warmUp, openingTime, thinkingTime, diagnosis, defeats, chains, costs, objective, retention, punishments, ideas, endgames, queenEffect, queenTrades, trades] = await Promise.all([
    getPlayerProgress(userId),
    getMoveQualityTally(userId),
    getCourseGamesOverview(userId),
    getErrorTrends(userId),
    getTimePressure(userId),
    getPressureProgress(userId),
    getOpportunityProgress(userId),
    getWarmUpEffect(userId),
    getOpeningTimeProgress(userId),
    getThinkingTime(userId),
    getDiagnosis(userId),
    getDefeats(userId),
    getErrorChains(userId),
    getPointCosts(userId),
    getObjectiveState(userId),
    getRetention(userId),
    getQuietPunishments(userId),
    getIdeaProgress(userId),
    getEndgameProgress(userId),
    getQueenEffect(userId),
    listFreeQueenTrades(userId),
    getTradeProgress(userId),
  ]);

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
        <EmptyState title="Aucune partie analysée pour l'instant">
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
