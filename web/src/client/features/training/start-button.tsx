"use client";

import { Loader2, TriangleAlert } from "lucide-react";
import { ENGINE_FAILURE_TEXT, useEngineDisplayStatus } from "@/client/features/engine-check/use-engine-timeout";
import { Button } from "@/components/ui/button";

/** « Commencer », une fois le moteur prêt : sans lui, les premiers coups ne seraient pas vérifiés. */
export function StartButton({ onStart }: { onStart: () => void }) {
  const { status } = useEngineDisplayStatus();
  return (
    <>
      <Button variant="primary" data-primary-action disabled={status !== "ready"} onClick={onStart}>
        {status === "loading" && <Loader2 aria-hidden="true" className="animate-spin" />}
        {status === "loading" ? "Chargement du moteur…" : "Commencer"}
      </Button>
      {(status === "timeout" || status === "error") && (
        <p role="alert" className="flex items-start gap-1.5 text-sm text-danger">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {ENGINE_FAILURE_TEXT[status]}
        </p>
      )}
    </>
  );
}
