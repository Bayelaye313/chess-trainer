import "server-only";
/** Tout ce qu'affiche la page Progrès : plus de vingt calculs, refaits seulement quand les données du compte changent. */
import { getCourseGamesOverview } from "@/server/queries/course-games";
import { getRetention } from "@/server/queries/debrief";
import { getDefeats } from "@/server/queries/defeats";
import { getDiagnosis } from "@/server/queries/diagnosis";
import { getErrorChains } from "@/server/queries/error-chains";
import { getErrorTrends } from "@/server/queries/error-trends";
import { getIdeaProgress } from "@/server/queries/idea-test";
import { getLatePoints } from "@/server/queries/late-points";
import { rememberForAccount } from "@/server/queries/memory";
import { getObjectiveState } from "@/server/queries/objective";
import { getOpportunityProgress } from "@/server/queries/opportunities";
import { getPointCosts } from "@/server/queries/point-costs";
import { getPressureProgress } from "@/server/queries/pressure-progress";
import { getMoveQualityTally, getPlayerProgress } from "@/server/queries/progress";
import { getQueenEffect, listFreeQueenTrades } from "@/server/queries/queen-effect";
import { getOpeningTimeProgress } from "@/server/queries/quick-decision";
import { getQuietPunishments } from "@/server/queries/quiet-punishment";
import { getThinkingTime } from "@/server/queries/thinking-time";
import { getTimePressure } from "@/server/queries/time-pressure";
import { getTradeProgress } from "@/server/queries/trade-choice";
import { getWarmUpEffect } from "@/server/queries/warm-up";
import { getEndgameProgress } from "@/server/queries/winning-endgames";

async function computeProgressReport(userId: string) {
  const [overview, qualityTally, courseGames, trends, timing, pressure, opportunities, warmUp, openingTime, thinkingTime, diagnosis, defeats, chains, costs, objective, retention, punishments, ideas, endgames, queenEffect, queenTrades, trades, latePoints] = await Promise.all([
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
    getLatePoints(userId),
  ]);
  return { overview, qualityTally, courseGames, trends, timing, pressure, opportunities, warmUp, openingTime, thinkingTime, diagnosis, defeats, chains, costs, objective, retention, punishments, ideas, endgames, queenEffect, queenTrades, trades, latePoints };
}

/** À ne pas modifier : partagé entre les visites. */
export const getProgressReport = (userId: string) => rememberForAccount(userId, computeProgressReport);
