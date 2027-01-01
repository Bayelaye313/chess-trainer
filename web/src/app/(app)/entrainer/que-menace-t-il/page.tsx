import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { FindThreatScreen } from "@/client/features/find-threat/find-threat-screen";
import { BackLink } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import { GetGamesActions } from "@/components/ui/get-games-actions";
import { PageHeader } from "@/components/ui/page-header";
import { drawThreats } from "@/server/queries/find-threat";

export const metadata: Metadata = { title: "Que menace-t-il ?" };
// Une nouvelle série à chaque visite.
export const dynamic = "force-dynamic";

/** Lire la menace d'un coup calme, puis y répondre. */
export default async function QueMenaceTIlPage() {
  const { id: userId } = await requireUser();
  const series = await drawThreats(userId);
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PageHeader back={<BackLink href="/entrainer">Réviser</BackLink>} title="Que menace-t-il ?" description="Les coups calmes sont les plus faciles à ignorer. Apprends à lire ce qu'ils préparent." />
      {series.positions.length > 0 ? (
        <FindThreatScreen initialSeries={series} />
      ) : (
        <EmptyState title="Aucune menace à lire" action={<GetGamesActions />}>Les coups calmes de tes adversaires arriveront ici, une fois tes parties Chess.com ou Lichess analysées.</EmptyState>
      )}
    </div>
  );
}
