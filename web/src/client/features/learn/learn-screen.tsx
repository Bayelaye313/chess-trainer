"use client";

/**
 * Orchestrateur de l'onglet « Apprendre » — dashboard de campagne à TROIS
 * états, même patron à niveaux que `openings/pieges-screen.tsx` (module →
 * thèmes → résolution) :
 *
 *  - `modules`  (NIVEAU 1) : `PatternAcademy` — la collection de patterns
 *    (rappel du jour, prochain pattern), puis les cours de stratégie repliés
 *    (`CourseCatalog`). Un clic sur un thème ouvre directement son cours.
 *  - `themes`   (NIVEAU 2) : `CourseCurriculum` — l'accordéon des 3 paliers de
 *    compétence (Bronze/Argent/Or = `theme.level`) de cette catégorie, cahier
 *    des charges du 2026-09-09 : « toujours plier les 3 niveaux en 3 bulles ».
 *    Reste accessible par deep-link `?categoryId=` (parcours d'un module entier)
 *    — plus jamais ouvert comme étape obligatoire entre une fiche et son
 *    arène. Le clic sur un thème partage le MÊME routage direct.
 *  - `lesson`   : Page de Cours (`ThemeLesson`) — TOUT thème a désormais
 *    un cours en arbre façon Lichess Study (`CourseTreeViewer`, cahier des
 *    charges du 2026-10-09 : rédigé, ou construit depuis ses exercices réels).
 *    Son bouton « Passer aux exercices ➔ » mène ensuite à `session`.
 *  - `session`  : résolution effective (`ThemeSession` + `AcademyPuzzleArena`).
 *  - `review`   : rejeu libre d'une vague maîtrisée (`ThemeReviewSession`).
 *
 * La vue vit dans l'adresse (`?categoryId=&themeId=&etape=`) : « précédent »
 * la remonte pas à pas. On sort d'un thème par où l'on y est entré : son
 * module s'il est dans l'adresse, la page d'origine (« Cours à revoir » d'un
 * exercice, « S'exercer » d'une analyse), sinon l'accueil de l'Académie.
 */
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTrail, useUrlState } from "@/client/navigation/use-trail";
import { EsportCanvas } from "@/components/ui/esport-page";
import { getCurriculumOverview } from "@/server/actions/curriculum";
import type { CurriculumCategoryOverview, CurriculumThemeOverview } from "@/server/queries/curriculum";
import { CourseCurriculum } from "./course-curriculum";
import { BackButton } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import { categoryLabel, ModuleIcon } from "./module-icon";
import { ThemeLesson } from "./theme-lesson";
import { ThemeReviewSession } from "./theme-review-session";
import { ThemeSession } from "./theme-session";
import { CourseCatalog } from "./course-catalog";
import { PatternAcademy } from "@/client/features/patterns/pattern-academy";
import type { PatternOverview } from "@/core/patterns/types";

type LearnView =
  | { kind: "modules" }
  | { kind: "themes"; categoryId: string }
  | { kind: "lesson"; categoryId: string; themeId: string }
  | { kind: "session"; categoryId: string; themeId: string }
  | { kind: "review"; categoryId: string; themeId: string };

/**
 * Un thème ouvre son cours (`lesson`), jamais une sous-liste ni l'échiquier
 * directement. Adresse périmée : accueil de l'Académie, pas une page cassée.
 */
function viewFromUrl(categories: readonly CurriculumCategoryOverview[], params: Pick<URLSearchParams, "get">): LearnView {
  const themeId = params.get("themeId");
  const categoryId = params.get("categoryId");
  const themeCategory = themeId && categories.find((c) => c.themes.some((t) => t.id === themeId));
  if (themeId && themeCategory) {
    const step = params.get("etape");
    return { kind: step === "session" || step === "review" ? step : "lesson", categoryId: themeCategory.id, themeId };
  }
  return categoryId && categories.some((c) => c.id === categoryId) ? { kind: "themes", categoryId } : { kind: "modules" };
}

function findTheme(
  categories: readonly CurriculumCategoryOverview[],
  categoryId: string,
  themeId: string,
): { category: CurriculumCategoryOverview; theme: CurriculumThemeOverview } | null {
  const category = categories.find((c) => c.id === categoryId);
  const theme = category?.themes.find((t) => t.id === themeId);
  return category && theme ? { category, theme } : null;
}

export function LearnScreen({ initialCategories, patterns }: { initialCategories: CurriculumCategoryOverview[]; patterns: PatternOverview }) {
  const router = useRouter();
  const { back } = useTrail();
  const { params, setUrl } = useUrlState();
  const [categories, setCategories] = useState(initialCategories);
  const view = viewFromUrl(categories, params);

  // Exercices quittés, par un bouton ou par « précédent » : la progression a changé.
  const lastKind = useRef(view.kind);
  useEffect(() => {
    if (lastKind.current === "session" && view.kind !== "session") getCurriculumOverview().then(setCategories, () => {});
    lastKind.current = view.kind;
  }, [view.kind]);

  const openTheme = (themeId: string, etape: "session" | "review" | null = null) => setUrl({ themeId, etape }, "push");
  const leaveCategory = () => (back ? router.push(back.href) : setUrl({ categoryId: null }, "push"));
  const inCategory = categories.find((c) => c.id === params.get("categoryId"));
  const leaveTheme = () => (back && !inCategory ? router.push(back.href) : setUrl({ themeId: null, etape: null }, "push"));
  const homeLabel = back?.label ?? "Académie";
  const exitLabel = inCategory ? categoryLabel(inCategory.id, inCategory.label) : homeLabel;

  if (view.kind === "session") {
    const found = findTheme(categories, view.categoryId, view.themeId);
    return (
      <EsportCanvas detail>
      <ThemeSession
        themeId={view.themeId}
        description={found?.theme.description ?? null}
        onBack={() => openTheme(view.themeId)}
        onExit={leaveTheme}
        exitLabel={exitLabel}
        onReview={() => openTheme(view.themeId, "review")}
      />
      </EsportCanvas>
    );
  }

  if (view.kind === "review") {
    const found = findTheme(categories, view.categoryId, view.themeId);
    return (
      <EsportCanvas detail>
      <ThemeReviewSession
        // `key` force un remontage complet à chaque entrée en révision — même
        // schéma que `ThemeLesson` : repartir d'un état local propre
        // (`reviewIndex`/`attempt` à 0) plutôt que de porter un état résiduel
        // d'une précédente session de révision sur un AUTRE thème.
        key={view.themeId}
        themeId={view.themeId}
        description={found?.theme.description ?? null}
        onExit={leaveTheme}
        exitLabel={exitLabel}
      />
      </EsportCanvas>
    );
  }

  if (view.kind === "lesson") {
    const found = findTheme(categories, view.categoryId, view.themeId);
    if (!found) {
      return (
        <EsportCanvas detail>
        <div className="space-y-4">
          <BackButton onClick={leaveTheme}>{exitLabel}</BackButton>
          <EmptyState title="Thème introuvable." />
        </div>
        </EsportCanvas>
      );
    }
    return (
      <EsportCanvas detail>
      <ThemeLesson
        // `key` force un remontage complet à chaque changement de thème (le
        // nœud `view.kind === "lesson"` lui-même ne change pas d'un thème à
        // l'autre) — réinitialise proprement tout l'état local dérivé du
        // cours affiché (`ThemeLesson`/`CourseTreeViewer`) sans passer par un
        // `setState` en tête d'effet (voir leurs docstrings).
        key={found.theme.id}
        theme={found.theme}
        category={found.category}
        onStart={() => openTheme(view.themeId, "session")}
        onExit={leaveTheme}
        exitLabel={exitLabel}
      />
      </EsportCanvas>
    );
  }

  if (view.kind === "themes") {
    const category = categories.find((c) => c.id === view.categoryId);
    if (!category) {
      return (
        <EsportCanvas detail>
        <div className="space-y-4">
          <BackButton onClick={leaveCategory}>{homeLabel}</BackButton>
          <EmptyState title="Catégorie introuvable." />
        </div>
        </EsportCanvas>
      );
    }
    // Même purge « 0 exercice » que `CourseCurriculum` (feuille de route
    // Zone 1) : le compteur du header et l'accordéon défilent sur la MÊME
    // liste visible — jamais un décompte qui inclut des thèmes masqués.
    const visibleThemes = category.themes.filter((theme) => theme.totalPuzzles > 0);
    const masteredCount = visibleThemes.filter((t) => t.completedCount >= t.totalPuzzles).length;
    return (
      <EsportCanvas detail>
      <div className="space-y-6">
        <div>
          <BackButton onClick={leaveCategory}>{homeLabel}</BackButton>
          <h1 className="font-display text-[26px] leading-tight font-extrabold tracking-tight sm:text-[34px]">
            <ModuleIcon category={category.id} /> {categoryLabel(category.id, category.label)}
            {category.author && <span className="text-foreground-muted"> — {category.author}</span>}
          </h1>
          <p className="mt-1 line-clamp-2 max-w-[70ch] text-sm text-foreground-muted">{category.description}</p>
          <p className="mt-2 text-sm font-medium text-foreground">
            {masteredCount} / {visibleThemes.length} thème{visibleThemes.length > 1 ? "s" : ""} maîtrisé
            {masteredCount > 1 ? "s" : ""}
          </p>
        </div>
        <CourseCurriculum
          themes={visibleThemes}
          onSelectTheme={(themeId) => openTheme(themeId)}
          onReviewTheme={(themeId) => openTheme(themeId, "review")}
        />
      </div>
      </EsportCanvas>
    );
  }

  return (
    <PatternAcademy overview={patterns}>
      <CourseCatalog categories={categories} onOpenTheme={(themeId) => openTheme(themeId)} />
    </PatternAcademy>
  );
}
