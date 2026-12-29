"use server";

import { requireUser } from "@/server/auth/session";
import * as opportunities from "@/server/queries/opportunities";
import type { OpportunityAnswer, OpportunityPosition } from "@/server/queries/opportunities";

export async function drawOpportunities(): Promise<OpportunityPosition[]> {
  return opportunities.drawOpportunities((await requireUser()).id);
}

export async function recordOpportunityAnswer(answer: OpportunityAnswer): Promise<void> {
  await opportunities.recordOpportunityAnswer((await requireUser()).id, answer);
}
