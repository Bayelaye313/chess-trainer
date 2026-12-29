"use server";

import { requireUser } from "@/server/auth/session";
import type {
  ProgrammeSessionOutcome,
  ProgrammeSessionPayload,
  RecordProgrammeResultInput,
} from "@/core/programme/dto";
import { completeProgrammeSession, recordProgrammeResult, startOrResumeSession } from "@/server/queries/programme";

export async function startProgrammeSession(): Promise<ProgrammeSessionPayload | null> {
  return startOrResumeSession((await requireUser()).id);
}

export async function saveProgrammeResult(input: RecordProgrammeResultInput): Promise<void> {
  await recordProgrammeResult((await requireUser()).id, input);
}

export async function finishProgrammeSession(sessionId: string): Promise<ProgrammeSessionOutcome> {
  return completeProgrammeSession((await requireUser()).id, sessionId);
}
