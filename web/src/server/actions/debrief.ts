"use server";

import { requireUser } from "@/server/auth/session";
import * as debrief from "@/server/queries/debrief";
import type { DebriefAnswer } from "@/server/queries/debrief";
import { getFaultRepeat } from "@/server/queries/fault-repeat";
import type { FaultRepeat } from "@/core/training/fault-repeat";

/** Enregistre la réponse, et dit si l'erreur de la partie revient dans les autres. */
export async function recordDebriefAnswer(answer: DebriefAnswer): Promise<FaultRepeat | null> {
  const { id: userId } = await requireUser();
  await debrief.recordDebriefAnswer(userId, answer);
  return getFaultRepeat(userId, answer.gameId, answer.ply);
}
