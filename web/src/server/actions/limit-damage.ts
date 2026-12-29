"use server";

import { requireUser } from "@/server/auth/session";
import * as limitDamage from "@/server/queries/limit-damage";
import type { HoldAnswer, HoldPosition } from "@/server/queries/limit-damage";

export async function drawHoldPositions(): Promise<HoldPosition[]> {
  return limitDamage.drawHoldPositions((await requireUser()).id);
}

export async function recordHoldAnswer(answer: HoldAnswer): Promise<void> {
  await limitDamage.recordHoldAnswer((await requireUser()).id, answer);
}
