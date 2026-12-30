"use server";

import { revalidatePath } from "next/cache";
import type { SessionLength } from "@/core/training/day-session";
import { requireUser } from "@/server/auth/session";
import * as daySession from "@/server/queries/day-session";

export async function chooseSessionLength(minutes: SessionLength): Promise<void> {
  await daySession.chooseSessionLength((await requireUser()).id, minutes);
  revalidatePath("/");
}
