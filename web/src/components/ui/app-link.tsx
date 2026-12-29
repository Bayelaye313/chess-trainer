"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useTrail } from "@/client/navigation/use-trail";

type AppLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/** Lien interne qui note la page quittée : la page ouverte sait y revenir, sans changer d'onglet. */
export function AppLink({ href, ...props }: AppLinkProps) {
  const { to } = useTrail();
  return <Link href={to(href)} {...props} />;
}
