import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/server/auth/session";
import { LearnScreen } from "@/client/features/learn/learn-screen";
import { redirectOfTheme } from "@/core/patterns/bridge";
import { listCurriculumOverview } from "@/server/queries/curriculum";
import { getPatternOverview } from "@/server/queries/patterns";

export const metadata: Metadata = { title: "Académie" };
export const dynamic = "force-dynamic";

/** `?pattern=`, `?rappel=`, `?themeId=` et `?categoryId=` ouvrent une vue : lus par `LearnScreen`. */
export default async function ApprendrePage({ searchParams }: PageProps<"/apprendre">) {
  const { id: userId } = await requireUser();
  const { themeId } = await searchParams;
  const moved = typeof themeId === "string" ? redirectOfTheme(themeId) : null;
  if (moved) redirect(moved);
  const [categories, patterns] = await Promise.all([listCurriculumOverview(userId), getPatternOverview(userId)]);
  return <LearnScreen initialCategories={categories} patterns={patterns} />;
}
