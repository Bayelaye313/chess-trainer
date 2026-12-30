import { redirect } from "next/navigation";
import { requireUser } from "@/server/auth/session";
import { ArrowRight } from "lucide-react";
import { AppLink } from "@/components/ui/app-link";
import { PageHeader } from "@/components/ui/page-header";
import { DebriefCard } from "@/client/features/home/debrief-card";
import { RecallCard } from "@/client/features/home/recall-card";
import { ObjectiveCard } from "@/client/features/home/objective-card";
import { HomeShortcuts } from "@/client/features/home/shortcuts";
import { ResumeCourse } from "@/client/features/home/resume-course";
import { RecentGamesList } from "@/client/features/home/recent-games-list";
import { WelcomeCard } from "@/client/features/guide/welcome-card";
import { TodaySession } from "@/client/features/home/today-session";
import { TrainingPlan } from "@/client/features/reviews/training-recommendations-card";
import { getDebrief, getDueRecalls } from "@/server/queries/debrief";
import { listGamesSummary } from "@/server/queries/games";
import { getObjective } from "@/server/queries/objective";
import { listDeckOverviews } from "@/server/queries/reviews";
import { listTrainingRecommendations } from "@/server/queries/training";
import { getTrainingPreferences } from "@/server/queries/settings";
import { getErrorSessionOverview } from "@/server/queries/spaced-repetition";

// Séance du jour, cartes dues et parties récentes évoluent en continu
// (synchro en tâche de fond) : jamais de rendu figé au build.
export const dynamic = "force-dynamic";

const RECENT_GAMES = 3;

/**
 * Aujourd'hui : la séance construite à partir des erreurs, le débrief de la dernière session et ses rappels, LE seul objectif, les raccourcis,
 * le reste du plan et les 3 dernières parties. Le plan se règle dans
 * les Réglages ; la synchro des comptes n'a plus qu'une pastille d'en-tête.
 * `/?page=<n>` (ancienne pagination des parties) redirige vers `/parties`.
 */
export default async function HomePage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { id: userId } = await requireUser();
  const { page } = await searchParams;
  if (page !== undefined) redirect(`/parties?page=${encodeURIComponent(page)}`);

  // D'abord : fige la séance du jour, que `listDeckOverviews` relit.
  const overview = await getErrorSessionOverview(userId);
  const preferences = await getTrainingPreferences(userId);
  // Les exercices tactiques sont dans la séance ; la liste ne garde que le reste.
  const goals = preferences.goals.filter((goal) => goal !== "tactics");
  const loadObjective = getObjective(userId);
  const [{ games }, decks, recommendations, objective, debrief, recalls] = await Promise.all([
    listGamesSummary(userId, 1),
    listDeckOverviews(userId),
    goals.length > 0 ? listTrainingRecommendations(userId, undefined, undefined, { ...preferences, goals }) : [],
    loadObjective,
    loadObjective.then(({ current }) => getDebrief(userId, current?.id ?? null)),
    getDueRecalls(userId),
  ]);
  // Seulement ce qui est à REVOIR : les cartes jamais ouvertes arrivent par la séance.
  const dueTotal = decks.reduce((sum, deck) => (deck.id === "daily" ? sum : sum + deck.dueCount), 0);

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-6">
      <PageHeader title="Aujourd'hui" description="Commence par ta séance, le reste vient après." className="pb-0" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
      <div className="space-y-6">
        <TodaySession overview={overview} />
        <DebriefCard data={debrief} />
        <RecallCard due={recalls.length} />
        <ObjectiveCard data={objective} />
        <WelcomeCard />
        <HomeShortcuts dueTotal={dueTotal} />
        <TrainingPlan recommendations={recommendations} />
        <ResumeCourse />
      </div>

      <section aria-labelledby="parties-recentes">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 id="parties-recentes" className="font-display text-xl font-bold tracking-tight">
            Parties récentes
          </h2>
          <AppLink href="/parties" className="inline-flex min-h-11 items-center gap-1 text-sm text-foreground-muted hover:text-foreground">
            Voir tout
            <ArrowRight aria-hidden="true" className="size-4" />
          </AppLink>
        </div>
        <RecentGamesList games={games.slice(0, RECENT_GAMES)} page={1} hasMore={false} pageSize={RECENT_GAMES} paginationHref={() => "/parties"} gameHref={(id) => `/analyse/${id}`} compact />
      </section>
      </div>
    </div>
  );
}
