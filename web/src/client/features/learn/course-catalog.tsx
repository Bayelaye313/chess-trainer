"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CircleCheck, CircleDot } from "lucide-react";
import type { CurriculumCategoryOverview } from "@/server/queries/curriculum";
import { Button } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/disclosure";
import { takeBudget } from "@/components/ui/take-budget";
import { categoryLabel, ModuleIcon } from "./module-icon";
import { buildPlaybookModel, formatThemeProgress, type PlaybookCategorySection, type PlaybookThemeRow } from "./playbook-model";

function ThemeRow({ theme, onOpen }: { theme: PlaybookThemeRow; onOpen: (theme: PlaybookThemeRow) => void }) {
  const state =
    theme.state === "completed" ? { icon: CircleCheck, label: "Maîtrisé", className: "text-success" } : theme.state === "active" ? { icon: CircleDot, label: "À reprendre", className: "text-accent" } : null;
  const Icon = state?.icon;
  return (
    <li>
      <button type="button" onClick={() => onOpen(theme)} className="flex min-h-12 w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-surface-muted">
        <span className="w-8 shrink-0 font-mono text-xs text-foreground-subtle">{theme.moduleNumber}</span>
        <span className="min-w-0 flex-1 truncate text-sm text-foreground">{theme.title}</span>
        {state && Icon && (
          <span className={`hidden shrink-0 items-center gap-1 text-xs sm:inline-flex ${state.className}`}>
            <Icon aria-hidden="true" className="size-3.5" />
            {state.label}
          </span>
        )}
        <span className="w-16 shrink-0 text-right font-mono text-xs text-foreground-muted">{formatThemeProgress(theme)}</span>
      </button>
    </li>
  );
}

/** Thèmes visibles par catégorie avant « Voir tout ». */
const VISIBLE_THEMES = 10;

function CategorySection({ section, onOpen }: { section: PlaybookCategorySection; onOpen: (theme: PlaybookThemeRow) => void }) {
  const [showAll, setShowAll] = useState(false);
  const visible = takeBudget(section.levels, (group) => group.themes, showAll ? Number.POSITIVE_INFINITY : VISIBLE_THEMES);
  const hidden = Math.max(0, section.themes.length - VISIBLE_THEMES);
  return (
    <Disclosure
      id={`categorie-${section.id}`}
      summary={
        <span className="flex items-center gap-2">
          <ModuleIcon category={section.id} className="size-4" />
          {categoryLabel(section.id, section.label)}
          {section.author && <span className="font-normal text-foreground-muted">· {section.author}</span>}
        </span>
      }
      meta={
        <span className="font-mono">
          {section.masteredCount}/{section.totalCount}
        </span>
      }
    >
      <p className="mb-3 max-w-[70ch] text-sm text-foreground-muted">{section.description}</p>
      <div className="space-y-4">
        {visible.map(({ group, shown }) => {
          return (
          <section key={group.level}>
            <h3 className="mb-1 text-sm text-foreground-muted">
              {group.label} <span className="font-mono text-foreground-subtle">· {group.masteredCount}/{group.themes.length}</span>
            </h3>
            <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
              {shown.map((theme) => (
                <ThemeRow key={theme.id} theme={theme} onOpen={onOpen} />
              ))}
            </ul>
          </section>
          );
        })}
        {hidden > 0 && (
          <Button variant="ghost" onClick={() => setShowAll((value) => !value)}>
            {showAll ? "Réduire" : `Voir tout (${hidden} de plus)`}
          </Button>
        )}
      </div>
    </Disclosure>
  );
}

/** Les cours de stratégie de l'Académie, sous la collection de patterns : repliés, avec celui à reprendre s'il y en a un. */
export function CourseCatalog({ categories, onOpenTheme }: { categories: readonly CurriculumCategoryOverview[]; onOpenTheme: (themeId: string) => void }) {
  const { sections, activeTheme } = useMemo(() => buildPlaybookModel(categories), [categories]);
  if (sections.length === 0) return null;
  const started = activeTheme && activeTheme.completedCount > 0 ? activeTheme : null;
  return (
    <section aria-labelledby="cours-titre">
      <h2 id="cours-titre" className="font-display text-2xl font-extrabold tracking-tight">
        Cours de stratégie
      </h2>
      <p className="mb-3 text-sm text-foreground-muted">Plans, structures et finales, commentés coup par coup.</p>
      {started && (
        <Button className="mb-3" onClick={() => onOpenTheme(started.id)}>
          Reprendre : {started.title}
          <ArrowRight aria-hidden="true" />
        </Button>
      )}
      <div className="border-b border-border">
        {sections.map((section) => (
          <CategorySection key={section.id} section={section} onOpen={({ id }) => onOpenTheme(id)} />
        ))}
      </div>
    </section>
  );
}
