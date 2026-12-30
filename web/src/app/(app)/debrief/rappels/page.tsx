import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { DebriefScreen } from "@/client/features/debrief/debrief-screen";
import { BackLink } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { DEBRIEF_MOMENTS } from "@/core/training/debrief";
import { getDueRecalls } from "@/server/queries/debrief";

export const metadata: Metadata = { title: "Rappels" };
// Une position s'en va dès qu'elle est rejouée.
export const dynamic = "force-dynamic";

/** Les positions ratées au débrief, quelques jours après. */
export default async function RecallsPage() {
  const { id: userId } = await requireUser();
  const positions = await getDueRecalls(userId);
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PageHeader back={<BackLink href="/">Aujourd&apos;hui</BackLink>} title="Est-ce que ça reste ?" description="Tes positions de débrief, quelques jours après." />
      <DebriefScreen
        isRecall
        initialPositions={positions.slice(0, DEBRIEF_MOMENTS)}
        empty={<EmptyState title="Rien à revoir pour l'instant">Ce que tu ne trouves pas du premier coup au débrief revient ici trois jours plus tard.</EmptyState>}
      />
    </div>
  );
}
