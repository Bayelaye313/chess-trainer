"use server";

import { requireUser } from "@/server/auth/session";
import * as sprint from "@/server/queries/sprint";
import type { SprintAnswer, SprintPosition } from "@/server/queries/sprint";

export async function drawSprintPositions(): Promise<SprintPosition[]> {
  return sprint.drawSprintPositions((await requireUser()).id);
}

export async function recordSprintAnswer(answer: SprintAnswer): Promise<void> {
  await sprint.recordSprintAnswer((await requireUser()).id, answer);
}
