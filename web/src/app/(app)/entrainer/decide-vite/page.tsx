import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { QuickDecisionScreen } from "@/client/features/quick-decision/quick-decision-screen";
import { BackLink } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { drawQuickDecisions } from "@/server/queries/quick-decision";

export const metadata: Metadata = { title: "Décide vite" };
// Une nouvelle série à chaque visite.
export const dynamic = "force-dynamic";

/** Rejouer vite les coups d'ouverture qui ont coûté trop de temps au joueur. */
export default async function DecideVitePage() {
  const { id: userId } = await requireUser();
  const positions = await drawQuickDecisions(userId);
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PageHeader back={<BackLink href="/entrainer">Réviser</BackLink>} title="Décide vite" description="Les secondes perdues dans l'ouverture te manquent à la fin de la partie." />
      {positions.length > 0 ? (
        <QuickDecisionScreen initialPositions={positions} />
      ) : (
        <EmptyState title="Aucune longue réflexion à revoir">
          Les coups d&apos;ouverture qui te prennent trop de temps arriveront ici, une fois tes parties Chess.com ou Lichess importées avec leur pendule.
        </EmptyState>
      )}
    </div>
  );
}
