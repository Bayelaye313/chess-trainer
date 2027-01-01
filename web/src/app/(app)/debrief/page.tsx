import type { Metadata } from "next";
import { after } from "next/server";
import { requireUser } from "@/server/auth/session";
import { DebriefScreen } from "@/client/features/debrief/debrief-screen";
import { BackLink } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import { GetGamesActions } from "@/components/ui/get-games-actions";
import { PageHeader } from "@/components/ui/page-header";
import { getDebriefPositions } from "@/server/queries/debrief";
import { prepareFaultRepeat } from "@/server/queries/fault-repeat";
import { getObjectiveState } from "@/server/queries/objective";

export const metadata: Metadata = { title: "Débrief" };
// Les moments restants changent à chaque réponse.
export const dynamic = "force-dynamic";

/** Rejouer les coups les plus coûteux de la dernière session. */
export default async function DebriefPage({ searchParams }: { searchParams: Promise<{ partie?: string | string[] }> }) {
  const { id: userId } = await requireUser();
  // La partie qui vient d'être analysée : son moment d'abord.
  const { partie } = await searchParams;
  const first = typeof partie === "string" ? partie : undefined;
  const { id: objective } = await getObjectiveState(userId);
  const positions = await getDebriefPositions(userId, objective, undefined, first);
  after(() => prepareFaultRepeat(userId));
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PageHeader back={<BackLink href="/">Aujourd&apos;hui</BackLink>} title="Débrief" description="Les coups qui t'ont coûté le plus cher dans ta dernière session, un par partie." />
      <DebriefScreen
        key={first}
        initialPositions={positions}
        empty={<EmptyState title="Rien à rejouer" action={<GetGamesActions />}>Joue quelques parties sur Chess.com ou Lichess : leurs moments importants arriveront ici, une fois analysées.</EmptyState>}
      />
    </div>
  );
}
