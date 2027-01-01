import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { ThinkScreen } from "@/client/features/think-or-play/think-screen";
import { BackLink } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import { GetGamesActions } from "@/components/ui/get-games-actions";
import { PageHeader } from "@/components/ui/page-header";
import { drawThinkPositions } from "@/server/queries/think-or-play";

export const metadata: Metadata = { title: "Réfléchir ou jouer ?" };
// Une nouvelle série à chaque visite.
export const dynamic = "force-dynamic";

/** Repérer d'un coup d'œil les positions qui méritent une longue réflexion. */
export default async function ReflechirPage() {
  const { id: userId } = await requireUser();
  const positions = await drawThinkPositions(userId);
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PageHeader back={<BackLink href="/entrainer">Réviser</BackLink>} title="Réfléchir ou jouer ?" description="Garde ton temps pour les positions qui le méritent." />
      {positions.length > 0 ? (
        <ThinkScreen initialPositions={positions} />
      ) : (
        <EmptyState title="Pas encore assez de positions" action={<GetGamesActions />}>
          Il faut des positions calmes et des positions tendues tirées de tes parties. Elles arriveront ici, une fois tes parties Chess.com ou Lichess analysées.
        </EmptyState>
      )}
    </div>
  );
}
