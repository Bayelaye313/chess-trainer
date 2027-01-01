import { TriangleAlert } from "lucide-react";
import type { OpeningExit } from "@/core/engine/opening-replies";

const San = ({ children }: { children: string }) => <span className="font-mono font-semibold">{children}</span>;

/** Le joueur vient de sortir de l'ouverture : son coup, et celui qu'elle attendait. */
export function OpeningExitNote({ exit: { san, expectedSan, isAfterLine } }: { exit: OpeningExit }) {
  return (
    <p className="flex items-start gap-2">
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
      <span>
        Ton coup <San>{san}</San> {isAfterLine ? "sort des variantes connues. La plus suivie jouait" : "sort de l'ouverture. Elle continuait par"} <San>{expectedSan}</San>.
      </span>
    </p>
  );
}
