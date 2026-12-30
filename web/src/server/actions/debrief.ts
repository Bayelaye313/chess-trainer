"use server";

import { requireUser } from "@/server/auth/session";
import * as debrief from "@/server/queries/debrief";
import type { DebriefAnswer } from "@/server/queries/debrief";

export async function recordDebriefAnswer(answer: DebriefAnswer): Promise<void> {
  await debrief.recordDebriefAnswer((await requireUser()).id, answer);
}
