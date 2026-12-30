import "server-only";
import { and, asc, eq, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";
import { compareAround, type ProgressComparison } from "@/core/training/pressure-progress";
import { computePunishments, punishmentRates, type PunishmentReport } from "@/core/training/quiet-punishment";
import { formatTimeControl } from "@/lib/time-control";

export interface PunishmentOverview extends PunishmentReport {
  /** Fautes du joueur avant et depuis « Que menace-t-il ? », selon la réponse qui les punit. */
  progress: ProgressComparison<"quiet" | "sharp">;
  /** Positions différentes travaillées à l'exercice. */
  worked: number;
}

/** Les fautes punies par un coup calme, sur les parties terminées et analysées contre des humains. */
export async function getQuietPunishments(userId: string): Promise<PunishmentOverview> {
  const s = userScope(userId);
  const [rows, answers] = await Promise.all([
    db
      .select({
        gameId: moves.gameId,
        playedAt: games.playedAt,
        opponentName: games.opponentName,
        timeControl: games.timeControl,
        ply: moves.ply,
        side: moves.side,
        byPlayer: moves.byPlayer,
        san: moves.san,
        bestSan: moves.bestSan,
        cpBefore: moves.cpBefore,
        mateBefore: moves.mateBefore,
        cpAfter: moves.cpAfter,
        mateAfter: moves.mateAfter,
      })
      .from(moves)
      .innerJoin(games, eq(moves.gameId, games.id))
      .where(and(s.owns(moves, games), ne(games.source, "local"), isNotNull(games.result)))
      .orderBy(moves.gameId, moves.ply),
    db
      .select({ id: trainingEvents.entityId, at: trainingEvents.occurredAt })
      .from(trainingEvents)
      .where(s.where(trainingEvents, eq(trainingEvents.kind, "threat"), isNotNull(trainingEvents.score)))
      .orderBy(asc(trainingEvents.occurredAt)),
  ]);

  const played = [...Map.groupBy(rows, ({ gameId }) => gameId)].map(([id, plies]) => ({ id, playedAt: plies[0].playedAt, opponentName: plies[0].opponentName, timeControl: plies[0].timeControl, moves: plies }));
  const measured = played.map(({ playedAt, timeControl, moves: plies }) => ({ playedAt, speed: formatTimeControl(timeControl).split(" ")[0], tallies: punishmentRates(plies, true) }));
  return {
    ...computePunishments(played),
    progress: compareAround(measured, answers[0]?.at ?? null, ["quiet", "sharp"]),
    worked: new Set(answers.map(({ id }) => id)).size,
  };
}
