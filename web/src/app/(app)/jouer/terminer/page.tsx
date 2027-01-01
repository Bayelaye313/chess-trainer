import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { ReplayScreen } from "@/client/features/play/replay-screen";
import { BackLink } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import { GetGamesActions } from "@/components/ui/get-games-actions";
import { PageHeader } from "@/components/ui/page-header";
import { listReplayPositions } from "@/server/queries/replay-positions";

export const metadata: Metadata = { title: "Termine ta partie" };
export const dynamic = "force-dynamic";

/** Reprendre contre le bot les positions gagnantes que le joueur n'a pas gagnées. */
export default async function TerminerPage() {
  const { id: userId } = await requireUser();
  const positions = await listReplayPositions(userId);
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PageHeader
        back={<BackLink href="/jouer">Jouer</BackLink>}
        title="Termine ta partie"
        description="Tu étais gagnant, tu n'as pas gagné. Reprends la position contre un bot, avec le temps qu'il te restait."
      />
      {positions.length > 0 ? (
        <ReplayScreen positions={positions} />
      ) : (
        <EmptyState title="Aucune position à reprendre" action={<GetGamesActions />}>
          Les parties importées de Chess.com ou Lichess où tu as eu un net avantage sans gagner arriveront ici.
        </EmptyState>
      )}
    </div>
  );
}
