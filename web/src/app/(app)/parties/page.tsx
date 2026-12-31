import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { BackLink } from "@/components/ui/back-link";
import { PageHeader } from "@/components/ui/page-header";
import { NewGames } from "@/client/features/sync/new-games";
import { GamesSearchList } from "@/client/features/home/games-search-list";
import { GAMES_PAGE_SIZE, listGamesSummary } from "@/server/queries/games";

export const metadata: Metadata = { title: "Mes parties" };
export const dynamic = "force-dynamic";

/** Toutes les parties (recherche + pagination `?page=<n>`), ex-liste de l'accueil. */
export default async function PartiesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { id: userId } = await requireUser();
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { games, hasMore } = await listGamesSummary(userId, page);

  return (
    <div className="mx-auto w-full max-w-[960px]">
      <PageHeader back={<BackLink href="/rapport">Progrès</BackLink>} title="Mes parties" description="Parties importées et parties contre le bot, des plus récentes aux plus anciennes." />
      <NewGames />
      <GamesSearchList games={games} page={page} hasMore={hasMore} pageSize={GAMES_PAGE_SIZE} />
    </div>
  );
}
