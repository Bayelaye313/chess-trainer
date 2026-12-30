import { ChevronLeft, ChevronRight } from "lucide-react";
import type { LineStep } from "@/core/analysis/fault-reason";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";

export interface ShownStep {
  line: number;
  step: number;
}

interface LinesProps {
  lines: readonly { title: string; steps: readonly LineStep[] }[];
  shown: ShownStep | null;
  onShow: (shown: ShownStep | null) => void;
}

/** Avancer et reculer d'un coup. Sur téléphone, sous l'échiquier dès que la suite se déroule : les deux tiennent à l'écran. */
export function StepButtons({ lines, shown, onShow, className }: LinesProps & { className?: string }) {
  const line = shown?.line ?? 0;
  const go = (step: number) => onShow(step < 0 ? null : { line, step });
  return (
    <div className={cx("gap-2", className)}>
      <Button aria-label="Coup précédent" disabled={!shown} onClick={() => go(shown!.step - 1)}>
        <ChevronLeft aria-hidden="true" />
      </Button>
      <Button disabled={shown?.step === lines[line].steps.length - 1} onClick={() => go((shown?.step ?? -1) + 1)}>
        {shown ? "Coup suivant" : "Dérouler sur l'échiquier"}
        <ChevronRight aria-hidden="true" />
      </Button>
    </div>
  );
}

/** Les suites du moteur, à dérouler sur l'échiquier. `ply` : demi-coup de leur premier coup. */
export function LineExplorer({ lines, ply, shown, onShow }: LinesProps & { ply: number }) {
  return (
    <div className="space-y-3 border-t border-border pt-3">
      {lines.map(({ title, steps }, line) => (
        <div key={title}>
          <p className="text-sm text-foreground-muted">{title}</p>
          <ol className="mt-1 flex flex-wrap items-center gap-x-0.5 gap-y-1 font-mono text-sm">
            {steps.map(({ san }, step) => {
              const at = ply + step;
              const isShown = shown?.line === line && shown.step === step;
              return (
                <li key={step} className="flex items-center">
                  {(at % 2 === 1 || step === 0) && <span className="pl-1 text-xs text-foreground-muted">{Math.ceil(at / 2)}{at % 2 === 1 ? "." : "…"}</span>}
                  <button type="button" aria-pressed={isShown} onClick={() => onShow({ line, step })} className={cx("min-h-9 min-w-9 rounded-md px-1.5 font-semibold", isShown ? "bg-accent text-white" : "hover:bg-surface-muted")}>
                    {san}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
      <StepButtons lines={lines} shown={shown} onShow={onShow} className={shown ? "hidden lg:flex" : "flex"} />
    </div>
  );
}
