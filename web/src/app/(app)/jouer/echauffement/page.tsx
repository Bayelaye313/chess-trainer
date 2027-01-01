import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { OpportunityScreen } from "@/client/features/opportunities/opportunity-screen";
import { BackLink } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import { GetGamesActions } from "@/components/ui/get-games-actions";
import { PageHeader } from "@/components/ui/page-header";
import { WARM_UP_SIZE } from "@/core/training/opportunities";
import { drawOpportunities } from "@/server/queries/opportunities";

export const metadata: Metadata = { title: "Échauffement" };
// Une nouvelle série à chaque visite.
export const dynamic = "force-dynamic";

/** « Y a-t-il quelque chose ? » en version courte, avant la première partie. */
export default async function EchauffementPage() {
  const { id: userId } = await requireUser();
  const positions = await drawOpportunities(userId, WARM_UP_SIZE);
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PageHeader back={<BackLink href="/jouer">Jouer</BackLink>} title="Échauffement" description="Deux ou trois minutes pour te mettre dedans avant ta première partie." />
      {positions.length > 0 ? (
        <OpportunityScreen initialPositions={positions} />
      ) : (
        <EmptyState title="Pas encore de quoi t'échauffer" action={<GetGamesActions />}>
          L&apos;échauffement se sert des erreurs de tes adversaires. Elles arriveront ici, une fois tes parties Chess.com ou Lichess importées et analysées.
        </EmptyState>
      )}
    </div>
  );
}
