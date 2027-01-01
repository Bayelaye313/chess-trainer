import { CircleCheck, CircleX, type LucideIcon } from "lucide-react";
import type { DebriefOutcome } from "@/core/training/debrief";

export const DEBRIEF_OUTCOME: Record<DebriefOutcome, { title: string; short: string; icon: LucideIcon; className: string }> = {
  found: { title: "Bien vu", short: "Retrouvé", icon: CircleCheck, className: "text-success" },
  second: { title: "Trouvé au second essai", short: "2e essai", icon: CircleCheck, className: "text-warning" },
  missed: { title: "Pas encore", short: "Raté", icon: CircleX, className: "text-danger" },
};
