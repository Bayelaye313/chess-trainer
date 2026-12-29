"use client";

import { useCallback } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { backTarget, linkFrom, readTrail, tabPathname, TRAIL_PARAM, type BackTarget } from "@/lib/trail";

/** Le fil de la page affichée (voir `lib/trail.ts`). */
export function useTrail() {
  const pathname = usePathname();
  const params = useSearchParams();
  const trail = readTrail(params);
  const own = new URLSearchParams(params);
  own.delete(TRAIL_PARAM);
  const current = own.size > 0 ? `${pathname}?${own}` : pathname;
  return {
    /** Lien vers `href` qui saura revenir ici. */
    to: (href: string) => linkFrom(current, trail, href),
    /** La page d'où l'on vient, `null` si on est entré directement. */
    back: backTarget(trail) as BackTarget | null,
    /** Chemin dont l'onglet reste allumé. */
    tab: tabPathname(pathname, trail),
  };
}

/**
 * État d'écran gardé dans l'adresse (vue ouverte, onglet) : le bouton
 * « précédent » du navigateur et les retours retombent dessus. `push` pour une
 * vue dont on doit pouvoir sortir par « précédent », `replace` pour un réglage.
 */
export function useUrlState() {
  const params = useSearchParams();
  const setUrl = useCallback((changes: Record<string, string | null>, mode: "push" | "replace" = "replace") => {
    const url = new URL(window.location.href);
    for (const [name, value] of Object.entries(changes)) {
      if (value === null) url.searchParams.delete(name);
      else url.searchParams.set(name, value);
    }
    const next = url.pathname + url.search;
    if (next === window.location.pathname + window.location.search) return;
    if (mode === "replace") window.history.replaceState(null, "", next);
    else {
      window.history.pushState(null, "", next);
      window.scrollTo({ top: 0 });
    }
  }, []);
  return { params, setUrl };
}
