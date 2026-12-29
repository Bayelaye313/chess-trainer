"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useTrail } from "@/client/navigation/use-trail";
import { buttonClass } from "./button";

/** Apparence commune à tous les retours, liens et boutons. */
export const BACK_CLASS =
  "-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm text-foreground-muted transition-colors hover:text-foreground";

interface BackProps {
  href: string;
  children: React.ReactNode;
}

function useBackTo({ href, children }: BackProps) {
  const { back } = useTrail();
  if (!back) return { href, label: children };
  // Même page que le retour par défaut : son nom est plus précis (« Caro-Kann » plutôt que « L'ouverture »).
  return { href: back.href, label: back.pathname === href.split("?")[0] ? children : back.label };
}

/**
 * Un seul style de retour, toujours en haut à gauche : « ← <page> ». Ramène à
 * la page d'où l'on vient ; `href` et `children` servent sans origine connue.
 */
export function BackLink(props: BackProps) {
  const { href, label } = useBackTo(props);
  return (
    <Link href={href} className={BACK_CLASS}>
      <ArrowLeft aria-hidden="true" className="size-4" />
      {label}
    </Link>
  );
}

/** Le même retour, en bouton de fin d'exercice. */
export function ReturnLink(props: BackProps) {
  const { href, label } = useBackTo(props);
  return (
    <Link href={href} className={buttonClass()}>
      <ArrowLeft aria-hidden="true" />
      {label}
    </Link>
  );
}

/** Retour vers une autre vue du même écran. */
export function BackButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={BACK_CLASS}>
      <ArrowLeft aria-hidden="true" className="size-4" />
      {children}
    </button>
  );
}
