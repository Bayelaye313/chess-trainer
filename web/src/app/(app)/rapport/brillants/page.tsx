import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { BackLink } from "@/components/ui/back-link";
import { PageHeader } from "@/components/ui/page-header";
import { parseFeat } from "@/client/features/reports/feat";
import { HallOfFame } from "@/client/features/reports/hall-of-fame";
import { listMasterpieces } from "@/server/queries/games";
import { rememberFromGames } from "@/server/queries/memory";
import { getMoveQualityTally } from "@/server/queries/progress";

// De nouvelles parties s'analysent en continu : lu à chaque requête.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Brillants et critiques" };

const LIMIT = 30;

const listBrilliants = (userId: string) => listMasterpieces(userId, LIMIT, ["brilliant"]);
const listCriticals = (userId: string) => listMasterpieces(userId, LIMIT, ["critical"]);

/** Les coups remarquables du joueur : Brillants et Critiques, sans jamais les mélanger. */
export default async function BrillantsPage({ searchParams }: { searchParams: Promise<{ qualite?: string | string[] }> }) {
  const { id: userId } = await requireUser();
  const { qualite } = await searchParams;
  const [tally, brilliant, critical] = await Promise.all([
    getMoveQualityTally(userId),
    rememberFromGames(userId, listBrilliants),
    rememberFromGames(userId, listCriticals),
  ]);

  return (
    <div className="mx-auto w-full max-w-[960px]">
      <PageHeader back={<BackLink href="/rapport">Progrès</BackLink>} title="Brillants et critiques" description="Deux façons de bien jouer, à ne pas confondre." />
      <HallOfFame
        initial={parseFeat(qualite)}
        groups={{
          brillant: { total: tally.brilliant, entries: brilliant },
          critique: { total: tally.critical, entries: critical },
        }}
      />
    </div>
  );
}
