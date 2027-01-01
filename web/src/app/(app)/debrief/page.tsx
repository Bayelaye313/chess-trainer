import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { DebriefScreen } from "@/client/features/debrief/debrief-screen";
import { BackLink } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import { GetGamesActions } from "@/components/ui/get-games-actions";
import { PageHeader } from "@/components/ui/page-header";
import { getDebriefPositions } from "@/server/queries/debrief";
import { getObjectiveState } from "@/server/queries/objective";

export const metadata: Metadata = { title: "Débrief" };
// Les moments restants changent à chaque réponse.
export const dynamic = "force-dynamic";

/** Rejouer les coups les plus coûteux de la dernière session. */
export default async function DebriefPage() {
  const { id: userId } = await requireUser();
  const { id: objective } = await getObjectiveState(userId);
  const positions = await getDebriefPositions(userId, objective);
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PageHeader back={<BackLink href="/">Aujourd&apos;hui</BackLink>} title="Débrief" description="Les coups qui t'ont coûté le plus cher dans ta dernière session, un par partie." />
      <DebriefScreen
        initialPositions={positions}
        empty={<EmptyState title="Rien à rejouer" action={<GetGamesActions />}>Joue quelques parties sur Chess.com ou Lichess : leurs moments importants arriveront ici, une fois analysées.</EmptyState>}
      />
    </div>
  );
}
