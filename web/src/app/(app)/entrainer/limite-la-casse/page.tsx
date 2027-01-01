import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { LimitDamageScreen } from "@/client/features/limit-damage/limit-damage-screen";
import { BackLink } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import { GetGamesActions } from "@/components/ui/get-games-actions";
import { PageHeader } from "@/components/ui/page-header";
import { drawHoldPositions } from "@/server/queries/limit-damage";

export const metadata: Metadata = { title: "Limite la casse" };
// Une nouvelle série à chaque visite.
export const dynamic = "force-dynamic";

/** Reprendre une partie juste après sa faute, sans en refaire une. */
export default async function LimiteLaCassePage() {
  const { id: userId } = await requireUser();
  const positions = await drawHoldPositions(userId);
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PageHeader back={<BackLink href="/entrainer">Réviser</BackLink>} title="Limite la casse" description="Tu viens de te tromper. L'important, maintenant, c'est de ne pas recommencer." />
      {positions.length > 0 ? (
        <LimitDamageScreen initialPositions={positions} />
      ) : (
        <EmptyState title="Aucune faute à reprendre" action={<GetGamesActions />}>Les positions juste après tes fautes arriveront ici, une fois tes parties Chess.com ou Lichess analysées.</EmptyState>
      )}
    </div>
  );
}
