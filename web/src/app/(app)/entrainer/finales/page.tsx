import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { EndgameScreen } from "@/client/features/endgames/endgame-screen";
import { BackLink } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import { GetGamesActions } from "@/components/ui/get-games-actions";
import { PageHeader } from "@/components/ui/page-header";
import { getEndgameLessons, listWinningEndgames } from "@/server/queries/winning-endgames";

export const metadata: Metadata = { title: "Gagne ta finale" };
export const dynamic = "force-dynamic";

/** Reprendre jusqu'au mat les finales gagnantes que le joueur n'a pas gagnées. */
export default async function FinalesPage() {
  const { id: userId } = await requireUser();
  const [positions, lessons] = await Promise.all([listWinningEndgames(userId), getEndgameLessons(userId)]);
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PageHeader back={<BackLink href="/entrainer">Réviser</BackLink>} title="Gagne ta finale" description="Des finales gagnantes que tu n'as pas gagnées. Cette fois, va jusqu'au bout." />
      {positions.length > 0 ? (
        <EndgameScreen positions={positions} lessons={lessons} />
      ) : (
        <EmptyState title="Aucune finale à reprendre" action={<GetGamesActions />}>Les finales gagnantes que tu n&apos;as pas gagnées arriveront ici, une fois tes parties Chess.com ou Lichess analysées.</EmptyState>
      )}
    </div>
  );
}
