import type { ReactNode } from "react";
import { Disclosure } from "@/components/ui/disclosure";

export interface ProgressQuestion {
  id: string;
  /** Tes parties y répondent déjà : affichée en clair. Sinon, repliée. */
  isAnswered: boolean;
  card: ReactNode;
}

/** Ce que tes parties disent déjà d'abord, le reste replié : une page de « on ne sait pas » cache ce qu'on sait. */
export function ProgressQuestions({ questions }: { questions: readonly ProgressQuestion[] }) {
  const answered = questions.filter(({ isAnswered }) => isAnswered);
  const pending = questions.filter(({ isAnswered }) => !isAnswered);
  return (
    <>
      {answered.map(({ id, card }) => (
        <div key={id}>{card}</div>
      ))}
      {pending.length > 0 && (
        <Disclosure summary="Pas encore de réponse nette" meta={`${pending.length} question${pending.length > 1 ? "s" : ""}`} className="border-b">
          <p className="text-sm text-foreground-muted">Il faut plus de parties, ou l&apos;écart peut venir du hasard. Ces questions remontent d&apos;elles-mêmes quand la réponse est claire.</p>
          <div className="mt-5 space-y-8">
            {pending.map(({ id, card }) => (
              <div key={id}>{card}</div>
            ))}
          </div>
        </Disclosure>
      )}
    </>
  );
}
