import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/server/db";

export const dynamic = "force-dynamic";

/**
 * Sonde de santé, publique (Docker, surveillance externe). Lit une vraie table :
 * une base absente ou non migrée répond 503. Ne renvoie aucun détail.
 */
export function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    db.get(sql`SELECT 1 FROM users LIMIT 1`);
    return NextResponse.json({ ok: true }, { headers });
  } catch (cause) {
    console.error("[health]", cause instanceof Error ? cause.message : cause);
    return NextResponse.json({ ok: false }, { status: 503, headers });
  }
}
