"use server";

import { requireUser } from "@/server/auth/session";
import * as endgames from "@/server/queries/winning-endgames";
import type { EndgameAnswer } from "@/server/queries/winning-endgames";

export async function recordEndgameAnswer(answer: EndgameAnswer): Promise<void> {
  await endgames.recordEndgameAnswer((await requireUser()).id, answer);
}
