"use server";

import { requireUser } from "@/server/auth/session";
import * as findThreat from "@/server/queries/find-threat";
import type { ThreatAnswer } from "@/server/queries/find-threat";

export async function drawThreats() {
  return findThreat.drawThreats((await requireUser()).id);
}

export async function recordThreatAnswer(answer: ThreatAnswer): Promise<void> {
  await findThreat.recordThreatAnswer((await requireUser()).id, answer);
}
