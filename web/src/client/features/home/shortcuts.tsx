"use client";

import { AppLink } from "@/components/ui/app-link";
import { useEffect, useState } from "react";
import { ChessKnight, Flame, Layers } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cx } from "@/components/ui/cx";
import { BOT_DISPLAY, readLastSetup, type BotSetup } from "@/client/features/play/bot-display";

function Shortcut({ href, icon: Icon, title, detail, className }: { href: string; icon: LucideIcon; title: string; detail: string; className?: string }) {
  return (
    <AppLink href={href} className={cx("flex min-h-16 items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:bg-surface-muted", className)}>
      <Icon aria-hidden="true" className="size-5 shrink-0 text-accent" />
      <span className="min-w-0">
        <span className="block font-medium text-foreground">{title}</span>
        <span className="block text-sm text-foreground-muted">{detail}</span>
      </span>
    </AppLink>
  );
}

/**
 * Raccourcis de l'accueil : l'échauffement, puis jouer et réviser. « Jouer » relance directement le dernier
 * réglage mémorisé (`/jouer?rejouer=1`, 1 clic) ; sinon il ouvre le réglage.
 */
export function HomeShortcuts({ dueTotal }: { dueTotal: number }) {
  const [last, setLast] = useState<BotSetup | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture d'une préférence locale après montage
  useEffect(() => setLast(readLastSetup()), []);

  const play = last
    ? { href: "/jouer?rejouer=1", title: "Rejouer", detail: `${BOT_DISPLAY[last.profileId].name} · ${last.color === "w" ? "Blancs" : "Noirs"}` }
    : { href: "/jouer", title: "Jouer", detail: "Choisis un bot" };

  return (
    <div className="grid grid-cols-2 gap-3">
      <Shortcut href="/jouer/echauffement" icon={Flame} title="Échauffement" detail="5 positions avant ta première partie" className="col-span-2" />
      <Shortcut href={play.href} icon={ChessKnight} title={play.title} detail={play.detail} />
      <Shortcut
        href="/entrainer"
        icon={Layers}
        title="Réviser"
        detail={dueTotal > 0 ? `${dueTotal} carte${dueTotal > 1 ? "s" : ""} à revoir` : "Toutes tes cartes"}
      />
    </div>
  );
}
