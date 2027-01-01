import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { SafeMoveScreen } from "@/client/features/safe-move/safe-move-screen";
import { BackLink } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import { GetGamesActions } from "@/components/ui/get-games-actions";
import { PageHeader } from "@/components/ui/page-header";
import { drawSafeMoves } from "@/server/queries/safe-move";

export const metadata: Metadata = { title: "Ce coup est-il sûr ?" };
// Une nouvelle série à chaque visite.
export const dynamic = "force-dynamic";

/** Vérifier un coup avant de le jouer, sur les vraies erreurs du joueur. */
export default async function CoupSurPage() {
  const { id: userId } = await requireUser();
  const positions = await drawSafeMoves(userId);
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PageHeader back={<BackLink href="/entrainer">Réviser</BackLink>} title="Ce coup est-il sûr ?" description="Une seule grosse erreur suffit souvent à perdre. Prends l'habitude de vérifier." />
      {positions.length > 0 ? (
        <SafeMoveScreen initialPositions={positions} />
      ) : (
        <EmptyState title="Aucune grosse erreur à revoir" action={<GetGamesActions />}>Les coups que ton adversaire pouvait punir arriveront ici, une fois tes parties Chess.com ou Lichess analysées.</EmptyState>
      )}
    </div>
  );
}
