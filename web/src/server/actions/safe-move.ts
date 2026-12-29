"use server";

import { requireUser } from "@/server/auth/session";
import * as safeMove from "@/server/queries/safe-move";
import type { SafeAnswer, SafePosition } from "@/server/queries/safe-move";

export async function drawSafeMoves(): Promise<SafePosition[]> {
  return safeMove.drawSafeMoves((await requireUser()).id);
}

export async function recordSafeAnswer(answer: SafeAnswer): Promise<void> {
  await safeMove.recordSafeAnswer((await requireUser()).id, answer);
}
