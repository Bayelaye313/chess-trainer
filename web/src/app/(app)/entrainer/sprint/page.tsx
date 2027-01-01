import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { SprintScreen } from "@/client/features/sprint/sprint-screen";
import { BackLink } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import { GetGamesActions } from "@/components/ui/get-games-actions";
import { PageHeader } from "@/components/ui/page-header";
import { drawSprintPositions } from "@/server/queries/sprint";

export const metadata: Metadata = { title: "Le sprint" };
// Une nouvelle série à chaque visite.
export const dynamic = "force-dynamic";

/** Garder son avantage dix coups, avec trente secondes à la pendule. */
export default async function SprintPage() {
  const { id: userId } = await requireUser();
  const positions = await drawSprintPositions(userId);
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PageHeader back={<BackLink href="/entrainer">Réviser</BackLink>} title="Le sprint" description="Les fins de tes parties, avec la pendule qui presse. Joue vite, sans rien lâcher." />
      {positions.length > 0 ? (
        <SprintScreen initialPositions={positions} />
      ) : (
        <EmptyState title="Aucune fin de partie à tenir" action={<GetGamesActions />}>Tes parties de plus de trente coups arriveront ici, une fois tes parties Chess.com ou Lichess analysées.</EmptyState>
      )}
    </div>
  );
}
