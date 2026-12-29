import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { LearnScreen } from "@/client/features/learn/learn-screen";
import { listCurriculumOverview } from "@/server/queries/curriculum";

export const metadata: Metadata = { title: "Académie" };
export const dynamic = "force-dynamic";

/** `?themeId=` / `?categoryId=` ouvrent un thème ou un module : lus par `LearnScreen`. */
export default async function ApprendrePage() {
  const { id: userId } = await requireUser();
  return <LearnScreen initialCategories={await listCurriculumOverview(userId)} />;
}
