"use client";

import { useEffect, useState } from "react";
import { useUrlState } from "@/client/navigation/use-trail";
import { loadSeries, saveSeries } from "@/client/storage/last-series";

const PARAM = "bilan";

/** Bilan de fin de série retrouvé en revenant sur la page (`?bilan=1`), par exemple après avoir ouvert une partie. */
export function useSeriesSummary<T>(exercise: string) {
  const { params, setUrl } = useUrlState();
  // `loading` : le stockage du navigateur n'est lisible qu'une fois la page montée.
  const [saved, setSaved] = useState<T[] | "loading" | null>(params.has(PARAM) ? "loading" : null);

  useEffect(() => {
    if (saved !== "loading") return;
    const results = loadSeries<T>(exercise);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique du stockage après montage
    setSaved(results);
    if (!results) setUrl({ [PARAM]: null });
  }, [saved, exercise, setUrl]);

  return {
    saved,
    keep: (results: readonly T[]) => {
      saveSeries(exercise, results);
      setUrl({ [PARAM]: "1" });
    },
    forget: () => {
      setSaved(null);
      setUrl({ [PARAM]: null });
    },
  };
}
