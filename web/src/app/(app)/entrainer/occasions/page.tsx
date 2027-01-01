import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { OpportunityScreen } from "@/client/features/opportunities/opportunity-screen";
import { BackLink } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import { GetGamesActions } from "@/components/ui/get-games-actions";
import { PageHeader } from "@/components/ui/page-header";
import { drawOpportunities, loadOpportunityReport } from "@/server/queries/opportunities";

export const metadata: Metadata = { title: "Y a-t-il quelque chose ?" };
// Une nouvelle série à chaque visite.
export const dynamic = "force-dynamic";

/** Reconnaître les erreurs adverses sans être prévenu, sur les parties du joueur. */
export default async function OccasionsPage() {
  const { id: userId } = await requireUser();
  const [positions, report] = await Promise.all([drawOpportunities(userId), loadOpportunityReport(userId)]);
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PageHeader
        back={<BackLink href="/entrainer">Réviser</BackLink>}
        title="Y a-t-il quelque chose ?"
        description="En partie, personne ne te prévient quand ton adversaire se trompe. Ici non plus."
      />
      {positions.length > 0 ? (
        <OpportunityScreen initialPositions={positions} initialReport={report} />
      ) : (
        <EmptyState title="Aucune erreur adverse à revoir" action={<GetGamesActions />}>
          Les grosses erreurs de tes adversaires arriveront ici, une fois tes parties Chess.com ou Lichess importées et analysées.
        </EmptyState>
      )}
    </div>
  );
}
