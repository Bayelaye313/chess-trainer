import "server-only";
import { eq, isNotNull } from "drizzle-orm";
import { db } from "@/server/db";
import { trainingEvents, userScope } from "@/server/db/user-scope";
import { computeLatePoints, promisedPoints, isLeakingLately, type LateGame, type LatePoints } from "@/core/training/late-points";
import { formatTimeControl } from "@/lib/time-control";
import { rememberFromGames } from "@/server/queries/memory";
import { loadFinishedMoves } from "@/server/queries/online-moves";

export interface LatePointsReport extends LatePoints {
  /** Sprints joués, et tenus. */
  practice: { played: number; kept: number };
}

/** Parties terminées contre des humains qui passent le 40e coup. */
async function computeLateGames(userId: string): Promise<LateGame[]> {
  return [...Map.groupBy(await loadFinishedMoves(userId), ({ gameId }) => gameId).values()].flatMap((plies): LateGame[] => {
    const [{ playedAt, timeControl, playerColor, result }] = plies;
    const promised = promisedPoints(plies, playerColor);
    if (promised === null) return [];
    const scored = result === "1/2-1/2" ? 0.5 : Number(result === (playerColor === "w" ? "1-0" : "0-1"));
    return [{ playedAt, speed: formatTimeControl(timeControl).split(" ")[0], promised, scored }];
  });
}

const loadLateGames = (userId: string) => rememberFromGames(userId, computeLateGames);

/** Ses dernières fins de partie lui coûtent-elles des points ? */
export const losesLatePoints = async (userId: string): Promise<boolean> => isLeakingLately(await loadLateGames(userId));

/** Parties terminées contre des humains qui passent le 40e coup, avant et depuis le premier sprint. */
export async function getLatePoints(userId: string): Promise<LatePointsReport> {
  const [late, sprints] = await Promise.all([
    loadLateGames(userId),
    db
      .select({ score: trainingEvents.score, at: trainingEvents.occurredAt })
      .from(trainingEvents)
      .where(userScope(userId).where(trainingEvents, eq(trainingEvents.kind, "sprint"), isNotNull(trainingEvents.score))),
  ]);

  const since = sprints.length > 0 ? new Date(Math.min(...sprints.map(({ at }) => at.getTime()))) : null;
  return { ...computeLatePoints(late, since), practice: { played: sprints.length, kept: sprints.filter(({ score }) => score === 1).length } };
}
