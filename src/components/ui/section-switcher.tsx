"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarClock, GraduationCap, Layers, Shield, type LucideIcon } from "lucide-react";
import { cx } from "./cx";

export interface SectionLink {
  href: string;
  label: string;
  /** À quoi sert la section, en quelques mots : c'est ce qui aide à choisir. */
  hint: string;
  icon: LucideIcon;
}

export function isSectionActive(href: string, pathname: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Sélecteur de section : les sous-pages d'une même destination — Réviser,
 * Académie, Pièges et Programme dans « S'entraîner » — chacune avec sa raison
 * d'être, pour choisir sans avoir à les ouvrir toutes. Ce sont des liens
 * (chaque section a sa route), pas des onglets ARIA.
 */
export function SectionSwitcher({ links, label }: { links: readonly SectionLink[]; label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="mb-6 grid grid-cols-2 gap-2 lg:grid-cols-4">
      {links.map(({ href, label: name, hint, icon: Icon }) => {
        const active = isSectionActive(href, pathname);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "flex min-h-14 items-start gap-2.5 rounded-lg border px-3 py-2.5 transition-colors",
              active ? "border-accent bg-accent/6 ring-1 ring-accent" : "border-border bg-surface hover:bg-surface-muted",
            )}
          >
            <Icon aria-hidden="true" className={cx("mt-0.5 size-5 shrink-0", active ? "text-accent" : "text-foreground-subtle")} />
            <span className="min-w-0">
              <span className={cx("block text-sm font-semibold", active ? "text-accent" : "text-foreground")}>{name}</span>
              <span className="block text-xs text-foreground-muted">{hint}</span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

export const TRAINING_SECTIONS: readonly SectionLink[] = [
  { href: "/entrainer", label: "Réviser", hint: "Corriger tes propres erreurs", icon: Layers },
  { href: "/apprendre", label: "Académie", hint: "Apprendre et retenir les patterns", icon: GraduationCap },
  { href: "/pieges", label: "Pièges", hint: "Déjouer les pièges d'ouverture", icon: Shield },
  { href: "/programme", label: "Programme", hint: "Une leçon par jour avec le coach", icon: CalendarClock },
];
