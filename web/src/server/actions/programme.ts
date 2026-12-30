"use server";

import { requireUser } from "@/server/auth/session";
import type {
  ProgrammeSessionOutcome,
  ProgrammeSessionPayload,
  RecordProgrammeResultInput,
} from "@/core/programme/dto";
import { chooseProgrammePhase, completeProgrammeSession, recordProgrammeResult, startOrResumeSession } from "@/server/queries/programme";

/** `key` : une leçon précise (`S3J5`) ou `RETRY_KEY` ; par défaut, la leçon du jour. */
export async function startProgrammeSession(key?: string): Promise<ProgrammeSessionPayload | null> {
  return startOrResumeSession((await requireUser()).id, key);
}

export async function chooseProgrammeStage(phaseIndex: number): Promise<void> {
  await chooseProgrammePhase((await requireUser()).id, phaseIndex);
}

export async function saveProgrammeResult(input: RecordProgrammeResultInput): Promise<void> {
  await recordProgrammeResult((await requireUser()).id, input);
}

export async function finishProgrammeSession(sessionId: string): Promise<ProgrammeSessionOutcome> {
  return completeProgrammeSession((await requireUser()).id, sessionId);
}
