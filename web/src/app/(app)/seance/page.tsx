import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ErrorSession } from "@/client/features/home/error-session";
import { requireUser } from "@/server/auth/session";
import { getDailyProgress } from "@/server/queries/spaced-repetition";

export const metadata: Metadata = { title: "Séance du jour" };
// L'avancement change à chaque exercice noté.
export const dynamic = "force-dynamic";

export default async function SeancePage() {
  const { id: userId } = await requireUser();
  const { puzzleIds, doneIds } = await getDailyProgress(userId);
  if (puzzleIds.length === 0) redirect("/");
  return (
    <div className="mx-auto w-full max-w-[1100px]">
      <ErrorSession total={puzzleIds.length} initialDone={doneIds.length} />
    </div>
  );
}
