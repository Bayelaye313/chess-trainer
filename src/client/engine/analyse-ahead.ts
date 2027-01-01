import type { PositionEvaluation } from "@/core/analysis/types";

/**
 * Analyse la position pendant que le joueur y réfléchit : son coup joué, il ne
 * reste qu'à analyser la suivante. `search` cherche toujours à fond, d'avance ou non.
 */
export function createAheadAnalyser(search: (fen: string) => Promise<PositionEvaluation>, stop: () => void) {
  const known = new Map<string, Promise<PositionEvaluation>>();
  /** Recherche d'avance en cours, que personne n'attend encore : la seule qu'on puisse couper. */
  let unclaimed: string | null = null;

  function cancel(): void {
    if (unclaimed === null) return;
    // Coupée, elle serait moins profonde que les autres.
    known.delete(unclaimed);
    unclaimed = null;
    stop();
  }

  return {
    analyse(fen: string): Promise<PositionEvaluation> {
      if (unclaimed === fen) unclaimed = null;
      return known.get(fen) ?? search(fen);
    },
    prepare(fen: string): void {
      if (unclaimed === fen) return;
      cancel();
      if (known.has(fen)) return;
      const evaluation = search(fen);
      known.set(fen, evaluation);
      unclaimed = fen;
      const settle = () => {
        if (unclaimed === fen && known.get(fen) === evaluation) unclaimed = null;
      };
      evaluation.then(settle, () => {
        settle();
        // Un échec se retente au coup joué.
        if (known.get(fen) === evaluation) known.delete(fen);
      });
    },
    cancel,
    /** Nouvelle partie. */
    reset(): void {
      cancel();
      known.clear();
    },
  };
}
