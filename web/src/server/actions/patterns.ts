"use server";

import { requireUser } from "@/server/auth/session";
import type { PatternLessonPayload, PatternResultInput, RecallItem } from "@/core/patterns/types";
import { getPatternLesson, getPatternRecall, recordPatternResult } from "@/server/queries/patterns";

export async function startPatternLesson(patternId: string): Promise<PatternLessonPayload | null> {
  return getPatternLesson((await requireUser()).id, patternId);
}

export async function startPatternRecall(): Promise<RecallItem[]> {
  return getPatternRecall((await requireUser()).id);
}

export async function savePatternResult(input: PatternResultInput): Promise<void> {
  if (!(await recordPatternResult((await requireUser()).id, input))) throw new Error("Résultat refusé");
}
