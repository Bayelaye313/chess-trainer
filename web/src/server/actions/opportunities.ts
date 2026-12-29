"use server";

import { SESSION_SIZE, WARM_UP_SIZE } from "@/core/training/opportunities";
import type { OpportunityReport } from "@/core/training/opportunity-report";
import { requireUser } from "@/server/auth/session";
import * as opportunities from "@/server/queries/opportunities";
import type { OpportunityAnswer, OpportunityPosition } from "@/server/queries/opportunities";

export async function drawOpportunities(isWarmUp: boolean): Promise<OpportunityPosition[]> {
  return opportunities.drawOpportunities((await requireUser()).id, isWarmUp ? WARM_UP_SIZE : SESSION_SIZE);
}

export async function loadOpportunityReport(): Promise<OpportunityReport> {
  return opportunities.loadOpportunityReport((await requireUser()).id);
}

export async function recordOpportunityAnswer(answer: OpportunityAnswer): Promise<void> {
  await opportunities.recordOpportunityAnswer((await requireUser()).id, answer);
}
