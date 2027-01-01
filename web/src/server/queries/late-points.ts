import "server-only";
import { eq, isNotNull } from "drizzle-orm";
import { db } from "@/server/db";
import { trainingEvents, userScope } from "@/server/db/user-scope";
import { computeLatePoints, promisedPoints, type LateGame, type LatePoints } from "@/core/training/late-points";
import { formatTimeControl } from "@/lib/time-control";
import { loadFinishedMoves } from "@/server/queries/online-moves";

export interface LatePointsReport extends LatePoints {
  /** Sprints joués, et tenus. */
  practice: { played: number; kept: number };
}

/** Parties terminées contre des humains qui passent le 40e coup, avant et depuis le premier sprint. */
export async function getLatePoints(userId: string): Promise<LatePointsReport> {
  const [all, sprints] = await Promise.all([
    loadFinishedMoves(userId),
    db
      .select({ score: trainingEvents.score, at: trainingEvents.occurredAt })
      .from(trainingEvents)
      .where(userScope(userId).where(trainingEvents, eq(trainingEvents.kind, "sprint"), isNotNull(trainingEvents.score))),
  ]);

  const late = [...Map.groupBy(all, ({ gameId }) => gameId).values()].flatMap((plies): LateGame[] => {
    const [{ playedAt, timeControl, playerColor, result }] = plies;
    const promised = promisedPoints(plies, playerColor);
    if (promised === null) return [];
    const scored = result === "1/2-1/2" ? 0.5 : Number(result === (playerColor === "w" ? "1-0" : "0-1"));
    return [{ playedAt, speed: formatTimeControl(timeControl).split(" ")[0], promised, scored }];
  });

  const since = sprints.length > 0 ? new Date(Math.min(...sprints.map(({ at }) => at.getTime()))) : null;
  return { ...computeLatePoints(late, since), practice: { played: sprints.length, kept: sprints.filter(({ score }) => score === 1).length } };
}
