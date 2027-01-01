"use server";

import { requireUser } from "@/server/auth/session";
import * as thinkOrPlay from "@/server/queries/think-or-play";
import type { ThinkAnswer, ThinkPosition } from "@/server/queries/think-or-play";

export async function drawThinkPositions(): Promise<ThinkPosition[]> {
  return thinkOrPlay.drawThinkPositions((await requireUser()).id);
}

export async function recordThinkAnswer(answer: ThinkAnswer): Promise<void> {
  await thinkOrPlay.recordThinkAnswer((await requireUser()).id, answer);
}
