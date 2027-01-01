"use client";

import { ArrowRight } from "lucide-react";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import type { QueenNote } from "@/server/queries/queen-effect";

const oneDecimal = (value: number) => value.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const worthText = (gain: number) => (gain >= 1.5 ? "mieux" : gain <= -1.5 ? "presque autant" : "autant");

/** Un échange de dames que rien n'imposait : le moteur n'y voit pas de faute, les parties du joueur si. */
export function QueenTradeNote({ note: { trade, effect }, onShow }: { note: QueenNote; onShow: (ply: number) => void }) {
  const { ply, san, keepSan, chances } = trade;
  return (
    <section aria-labelledby="echange-dames-titre">
      <h2 id="echange-dames-titre" className="font-display text-xl font-bold tracking-tight">
        Un échange de dames que rien n&apos;imposait
      </h2>
      <p className="mt-1 text-sm">
        Coup {Math.ceil(ply / 2)}, <span className="font-mono font-semibold">{san}</span> n&apos;est pas une faute. Mais garder les dames avec <span className="font-mono font-semibold">{keepSan}</span> valait {worthText(chances.keep - chances.trade)} ({Math.round(chances.keep)}&nbsp;% contre {Math.round(chances.trade)}&nbsp;%).
      </p>
      <p className="mt-1 text-sm text-foreground-muted">
        Avec les dames, tes adversaires perdent {oneDecimal(effect.with.opponent)} points de chances par coup, et toi {oneDecimal(effect.with.own)}. Sans elles : {oneDecimal(effect.without.opponent)} et {oneDecimal(effect.without.own)}.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button onClick={() => onShow(ply - 1)}>Voir la position</Button>
        <AppLink href="/entrainer/echanger" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-foreground-muted hover:text-foreground">
          Échanger ou garder ?
          <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
        </AppLink>
      </div>
    </section>
  );
}
