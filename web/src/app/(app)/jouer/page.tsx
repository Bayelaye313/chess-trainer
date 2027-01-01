import type { Metadata } from "next";
import { AppLink } from "@/components/ui/app-link";
import { ChevronRight, Flame, RotateCcw } from "lucide-react";
import { requireUser } from "@/server/auth/session";
import { PlayScreen } from "@/client/features/play/play-screen";
import { suggestBot } from "@/core/chess/suggested-bot";
import { PageHeader } from "@/components/ui/page-header";
import { MAIN_LINE_VARIATION_KEY, variationNameFrom } from "@/core/curriculum/opening-variation-key";
import type { NamedVariation } from "@/client/features/play/opening-picker";
import { listOpenings, type OpeningSummary } from "@/server/queries/openings";
import { getDailySessionState, listBotStartLines } from "@/server/queries/daily-plan";
import { playerLevel } from "@/server/queries/player-rating";
import { listReplayPositions } from "@/server/queries/replay-positions";

export const metadata: Metadata = { title: "Jouer" };
// Le plan du jour appliqué change les lignes imposées : jamais figé au build.
export const dynamic = "force-dynamic";

/** L'ouverture demandée par le lien ; `null` si elle est inconnue. Ses coups ne sont chargés qu'au lancement : c'est long. */
function readChoice(openings: readonly OpeningSummary[], openingId: string | undefined, variationKey: string | undefined): NamedVariation | null {
  if (!openingId || !openings.some(({ id }) => id === openingId)) return null;
  if (variationKey === MAIN_LINE_VARIATION_KEY) return { openingId, variationKey, name: "ligne principale" };
  const name = variationKey ? variationNameFrom(variationKey) : null;
  return { openingId, variationKey: name ? variationKey! : null, name: name ?? "" };
}

/**
 * Jouer contre un bot. `?rejouer=1` (raccourci de l'accueil) relance aussitôt
 * une partie avec le dernier réglage mémorisé. `?ouverture=&variante=&couleur=`
 * (page d'une ouverture) : réglage prêt, il reste à commencer.
 */
export default async function JouerPage({ searchParams }: { searchParams: Promise<{ rejouer?: string; ouverture?: string; variante?: string; couleur?: string }> }) {
  const { id: userId } = await requireUser();
  const { rejouer, ouverture, variante, couleur } = await searchParams;
  const [sessionState, positions, level] = await Promise.all([getDailySessionState(userId), listReplayPositions(userId), playerLevel(userId)]);
  const openings = listOpenings();
  const toWin = positions.filter((position) => !position.converted).length;
  // Plan du jour appliqué → lignes que le bot imposera (vide hors session ou sans « Ouvertures »/« Pièges »).
  const startLines = listBotStartLines(sessionState?.session ?? null);

  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <PageHeader title="Jouer" description="Une partie contre un bot, du débutant au maître, commentée coup par coup par le coach." />
      <PlayScreen
        startLines={startLines}
        suggestedBot={level && suggestBot(level)}
        autoStart={rejouer === "1"}
        openings={openings.map(({ id, name, side }) => ({ id, name, side }))}
        initialChoice={readChoice(openings, ouverture, variante)}
        initialColor={couleur === "w" || couleur === "b" ? couleur : undefined}
        links={
          <>
            <AppLink href="/jouer/echauffement" className="flex min-h-16 items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:bg-surface-muted">
              <Flame aria-hidden="true" className="size-5 shrink-0 text-accent" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">Échauffement</span>
                <span className="block text-sm text-foreground-muted">5 positions avant ta première partie</span>
              </span>
              <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-foreground-subtle" />
            </AppLink>
            {positions.length > 0 && (
              <AppLink href="/jouer/terminer" className="flex min-h-16 items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:bg-surface-muted">
                <RotateCcw aria-hidden="true" className="size-5 shrink-0 text-accent" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">Termine ta partie</span>
                  <span className="block text-sm text-foreground-muted">
                    {toWin > 0 ? `${toWin} position${toWin > 1 ? "s" : ""} où tu étais gagnant sans gagner` : "Toutes tes positions sont gagnées : rejoue-les quand tu veux"}
                  </span>
                </span>
                <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-foreground-subtle" />
              </AppLink>
            )}
          </>
        }
      />
    </div>
  );
}
