"use server";

import { requireUser } from "@/server/auth/session";
import * as trades from "@/server/queries/trade-choice";
import type { TradeAnswer, TradePosition } from "@/server/queries/trade-choice";

export async function drawTrades(): Promise<TradePosition[]> {
  return trades.drawTrades((await requireUser()).id);
}

export async function recordTradeAnswer(answer: TradeAnswer): Promise<void> {
  await trades.recordTradeAnswer((await requireUser()).id, answer);
}
