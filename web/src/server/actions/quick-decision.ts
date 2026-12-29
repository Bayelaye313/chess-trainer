"use server";

import { requireUser } from "@/server/auth/session";
import * as quickDecision from "@/server/queries/quick-decision";
import type { QuickAnswer, QuickPosition } from "@/server/queries/quick-decision";

export async function drawQuickDecisions(): Promise<QuickPosition[]> {
  return quickDecision.drawQuickDecisions((await requireUser()).id);
}

export async function recordQuickDecision(answer: QuickAnswer): Promise<void> {
  await quickDecision.recordQuickDecision((await requireUser()).id, answer);
}
