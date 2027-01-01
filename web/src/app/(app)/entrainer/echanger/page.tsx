import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { PreparingTrades } from "@/client/features/trade-choice/preparing-trades";
import { TradeChoiceScreen } from "@/client/features/trade-choice/trade-choice-screen";
import { BackLink } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import { GetGamesActions } from "@/components/ui/get-games-actions";
import { PageHeader } from "@/components/ui/page-header";
import { listUncheckedGames, startTradeCheck } from "@/server/import/check-trades";
import { drawTrades } from "@/server/queries/trade-choice";

export const metadata: Metadata = { title: "Échanger ou garder ?" };
// Une nouvelle série à chaque visite.
export const dynamic = "force-dynamic";

/** Assez de positions pour une vraie série, même si d'autres se préparent encore. */
const READY_SIZE = 6;

/** Choisir entre échanger une pièce et garder la tension, sur les vraies parties du joueur. */
export default async function EchangerPage() {
  const { id: userId } = await requireUser();
  const [positions, unchecked] = await Promise.all([drawTrades(userId), listUncheckedGames(userId)]);
  if (unchecked.length > 0) startTradeCheck(userId);
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PageHeader back={<BackLink href="/entrainer">Réviser</BackLink>} title="Échanger ou garder ?" description="Un échange égal ne l'est pas toujours. Décide avant de prendre par réflexe." />
      {positions.length >= READY_SIZE || (positions.length > 0 && unchecked.length === 0) ? (
        <TradeChoiceScreen initialPositions={positions} />
      ) : unchecked.length > 0 ? (
        <PreparingTrades />
      ) : (
        <EmptyState title="Aucun échange à travailler" action={<GetGamesActions />}>Les positions où un échange change vraiment la partie arriveront ici, une fois tes parties Chess.com ou Lichess analysées.</EmptyState>
      )}
    </div>
  );
}
