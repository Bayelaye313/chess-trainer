import type { Metadata } from "next";
import { after } from "next/server";
import { requireUser } from "@/server/auth/session";
import { DebriefScreen } from "@/client/features/debrief/debrief-screen";
import { BackLink } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import { GetGamesActions } from "@/components/ui/get-games-actions";
import { PageHeader } from "@/components/ui/page-header";
import { getDebrief, getDebriefPositions } from "@/server/queries/debrief";
import { prepareFaultRepeat } from "@/server/queries/fault-repeat";
import { getObjectiveState } from "@/server/queries/objective";

export const metadata: Metadata = { title: "Débrief" };
// Les moments restants changent à chaque réponse.
export const dynamic = "force-dynamic";

/** Pourquoi il n'y a rien à rejouer. */
async function NothingToReplay({ userId }: { userId: string }) {
  const debrief = await getDebrief(userId, null);
  if (!debrief) return <EmptyState title="Rien à rejouer" action={<GetGamesActions />}>Joue quelques parties sur Chess.com ou Lichess : leurs moments importants arriveront ici, une fois analysées.</EmptyState>;
  if (debrief.analysed === 0) return <EmptyState title="Analyse en cours">Les moments importants de ta dernière session arriveront ici, une fois tes parties analysées.</EmptyState>;
  return <EmptyState title="Aucune vraie faute dans ta dernière session">Bien joué, il n&apos;y a rien à rejouer. Tes prochaines parties arriveront ici, une fois analysées.</EmptyState>;
}

/** Rejouer les coups les plus coûteux des dernières parties. */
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
      <PageHeader back={<BackLink href="/">Aujourd&apos;hui</BackLink>} title="Débrief" description="Les coups qui t'ont coûté le plus cher dans tes dernières parties, un par partie." />
      <DebriefScreen
        key={first}
        initialPositions={positions}
        empty={<NothingToReplay userId={userId} />}
      />
    </div>
  );
}
