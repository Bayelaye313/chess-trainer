import "server-only";
/** Positions d'échange au choix net, gardées en réglage : `server/import/check-trades.ts` les remplit. */
import { eq } from "drizzle-orm";
import type { CheckedTrade } from "@/core/training/trade-choice";
import { db } from "@/server/db";
import { SETTING_KEYS } from "@/server/db/settings-keys";
import { settings, userScope } from "@/server/db/user-scope";

export interface TradeBank {
  /** Parties déjà passées au crible. */
  games: string[];
  /** Par « partie:demi-coup ». */
  positions: Record<string, CheckedTrade>;
  /** Échanges de dames lancés librement par le joueur, nets ou non : `server/queries/queen-effect.ts`. */
  queens: Record<string, CheckedTrade>;
}

export async function readTradeBank(userId: string): Promise<TradeBank> {
  const [row] = await db.select({ value: settings.value }).from(settings).where(userScope(userId).where(settings, eq(settings.key, SETTING_KEYS.tradeBank))).limit(1);
  const value = row?.value as Partial<TradeBank> | null | undefined;
  return { games: value?.games ?? [], positions: value?.positions ?? {}, queens: value?.queens ?? {} };
}

export async function writeTradeBank(userId: string, value: TradeBank): Promise<void> {
  const updatedAt = new Date();
  await db
    .insert(settings)
    .values(userScope(userId).own({ key: SETTING_KEYS.tradeBank, value, updatedAt }))
    .onConflictDoUpdate({ target: [settings.userId, settings.key], set: { value, updatedAt } });
}
