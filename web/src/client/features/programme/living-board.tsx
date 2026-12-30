"use client";

import { useEffect, useMemo, useState } from "react";
import { Chessboard } from "react-chessboard";
import { ESPORT_BOARD_OPTIONS, lastMoveSquareStyles } from "@/client/features/board/board-theme";
import { SETUP_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import { replayPlies } from "@/core/chess/replay";

const STEP_MS = 1500;
/** Sur la position de départ et sur la dernière : le temps de lire. */
const REST_MS = 2600;

/** L'idée de la leçon, jouée en boucle. Reste sur la position de départ si l'utilisateur limite les animations. */
export function LivingBoard({ fen, line }: { fen: string; line: string[] }) {
  const plies = useMemo(() => replayPlies(fen, line), [fen, line]);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setStep(step === line.length ? 0 : step + 1), step === 0 || step === line.length ? REST_MS : STEP_MS);
    return () => window.clearTimeout(timer);
  }, [step, line.length]);

  const last = step > 0 ? line[step - 1] : null;
  return (
    <div aria-hidden="true" className="on-brand brand-panel board-stage pointer-events-none w-full">
      <Chessboard
        options={{
          ...ESPORT_BOARD_OPTIONS,
          id: "programme-apercu",
          position: step === 0 ? fen : plies[step - 1].fenAfter,
          boardOrientation: fen.split(" ")[1] === "w" ? "white" : "black",
          allowDragging: false,
          showNotation: false,
          animationDurationInMs: SETUP_MOVE_ANIMATION_MS,
          squareStyles: last ? lastMoveSquareStyles(last.slice(0, 2), last.slice(2, 4)) : {},
        }}
      />
    </div>
  );
}
