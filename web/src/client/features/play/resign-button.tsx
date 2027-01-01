"use client";

import { useEffect, useState } from "react";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Le temps de confirmer ; passé ce délai, le bouton se désarme. */
const CONFIRM_MS = 4_000;

/** Abandon en deux appuis : il est définitif, et voisin d'« Annuler le coup » sur téléphone. */
export function ResignButton({ onResign }: { onResign: () => void }) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = window.setTimeout(() => setArmed(false), CONFIRM_MS);
    return () => window.clearTimeout(timer);
  }, [armed]);

  return (
    <Button variant="danger" aria-live="polite" onClick={armed ? onResign : () => setArmed(true)}>
      <Flag aria-hidden="true" />
      {armed ? "Confirmer" : "Abandonner"}
    </Button>
  );
}
