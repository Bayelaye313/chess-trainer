/**
 * Fil d'Ariane porté par l'adresse (`?de=<page>`, répété, de la plus ancienne
 * à la plus récente). Une page partagée (analyse, cours, exercice) sait ainsi
 * d'où l'on vient : son retour y ramène, et l'onglet de départ reste allumé.
 * L'adresse survit au rechargement et au bouton « précédent ».
 */
export const TRAIL_PARAM = "de";

interface Route {
  pattern: RegExp;
  /** Nom de la page sur un bouton de retour. */
  label: string;
  /** Page où mène déjà le retour par défaut : inutile de la noter. */
  parent?: (id: string) => string;
  /** Page d'accueil d'un onglet ou d'une section : on y repart sans fil. */
  root?: boolean;
}

const ROUTES: readonly Route[] = [
  { pattern: /^\/$/, label: "Aujourd'hui", root: true },
  { pattern: /^\/seance$/, label: "Séance du jour", root: true },
  { pattern: /^\/debrief$/, label: "Débrief", parent: () => "/" },
  { pattern: /^\/jouer$/, label: "Jouer", root: true },
  { pattern: /^\/jouer\/echauffement$/, label: "Échauffement", parent: () => "/jouer" },
  { pattern: /^\/jouer\/terminer$/, label: "Termine ta partie", parent: () => "/jouer" },
  { pattern: /^\/ouvertures$/, label: "Ouvertures", root: true },
  { pattern: /^\/ouvertures\/historique-endurance$/, label: "Historique d'endurance", parent: () => "/ouvertures" },
  { pattern: /^\/ouvertures\/([\w-]+)$/, label: "L'ouverture", parent: () => "/ouvertures" },
  { pattern: /^\/ouvertures\/([\w-]+)\/cours$/, label: "Le cours", parent: (id) => `/ouvertures/${id}` },
  { pattern: /^\/entrainer$/, label: "Réviser", root: true },
  { pattern: /^\/entrainer\/occasions$/, label: "Y a-t-il quelque chose ?", parent: () => "/entrainer" },
  { pattern: /^\/entrainer\/decide-vite$/, label: "Décide vite", parent: () => "/entrainer" },
  { pattern: /^\/entrainer\/reflechir$/, label: "Réfléchir ou jouer ?", parent: () => "/entrainer" },
  { pattern: /^\/entrainer\/coup-sur$/, label: "Ce coup est-il sûr ?", parent: () => "/entrainer" },
  { pattern: /^\/entrainer\/limite-la-casse$/, label: "Limite la casse", parent: () => "/entrainer" },
  { pattern: /^\/entrainer\/echanger$/, label: "Échanger ou garder ?", parent: () => "/entrainer" },
  { pattern: /^\/entrainer\/finales$/, label: "Gagne ta finale", parent: () => "/entrainer" },
  { pattern: /^\/entrainer\/sprint$/, label: "Le sprint", parent: () => "/entrainer" },
  { pattern: /^\/entrainer\/que-menace-t-il$/, label: "Que menace-t-il ?", parent: () => "/entrainer" },
  { pattern: /^\/apprendre$/, label: "Académie", root: true },
  { pattern: /^\/pieges$/, label: "Pièges", root: true },
  { pattern: /^\/pieges\/([\w-]+)$/, label: "Le piège", parent: () => "/pieges" },
  { pattern: /^\/programme$/, label: "Programme", root: true },
  { pattern: /^\/rapport$/, label: "Progrès", root: true },
  { pattern: /^\/rapport\/semaine$/, label: "Ta semaine", parent: () => "/rapport" },
  { pattern: /^\/rapport\/brillants$/, label: "Brillants et critiques", parent: () => "/rapport" },
  { pattern: /^\/rapport\/ouvertures\/([\w-]+)$/, label: "Mes parties dans le cours", parent: () => "/rapport?onglet=ouvertures" },
  { pattern: /^\/parties$/, label: "Mes parties", parent: () => "/rapport" },
  { pattern: /^\/analyse\/([\w-]+)$/, label: "La partie", parent: () => "/parties" },
  { pattern: /^\/plus$/, label: "Réglages", parent: () => "/" },
];

interface Place {
  /** Adresse sans le fil ni l'ancre. */
  href: string;
  pathname: string;
  hash: string;
  route: Route;
  parent: string | null;
}

/** `null` : page inconnue ou adresse externe, jamais suivie. */
function locate(href: string): Place | null {
  if (!/^\/(?![/\\])/.test(href)) return null;
  const url = new URL(href, "http://local");
  const route = ROUTES.find(({ pattern }) => pattern.test(url.pathname));
  if (!route) return null;
  url.searchParams.delete(TRAIL_PARAM);
  const id = route.pattern.exec(url.pathname)?.[1] ?? "";
  return { href: url.pathname + url.search, pathname: url.pathname, hash: url.hash, route, parent: route.parent?.(id) ?? null };
}

/** Le fil lu dans l'adresse ; ce qui n'est pas une page de l'application est ignoré. */
export function readTrail(params: Pick<URLSearchParams, "getAll">): string[] {
  return params.getAll(TRAIL_PARAM).flatMap((href) => locate(href)?.href ?? []);
}

export function withTrail(href: string, trail: readonly string[]): string {
  const place = locate(href);
  if (!place || trail.length === 0) return href;
  const query = trail.map((step) => `${TRAIL_PARAM}=${encodeURIComponent(step)}`).join("&");
  return `${place.href}${place.href.includes("?") ? "&" : "?"}${query}${place.hash}`;
}

/** Lien vers `target` depuis la page `current` (atteinte par `trail`). */
export function linkFrom(current: string, trail: readonly string[], target: string): string {
  const from = locate(current);
  const to = locate(target);
  if (!from || !to) return target;
  // Un thème précis de l'Académie n'est pas l'accueil de la section.
  const isRoot = to.route.root && !(to.pathname === "/apprendre" && to.href !== to.pathname);
  if (isRoot) return target;
  // Page du même genre déjà sur le chemin : on revient à ce point, au lieu d'allonger le fil en boucle.
  const steps = [...trail, from.href];
  const seen = steps.findIndex((step) => locate(step)?.route === to.route);
  const kept = seen >= 0 ? steps.slice(0, seen) : steps;
  return withTrail(target, kept.length === 1 && kept[0] === to.parent ? [] : kept);
}

export interface BackTarget {
  href: string;
  label: string;
  pathname: string;
}

/** La page d'où l'on vient, ou `null` sans fil. */
export function backTarget(trail: readonly string[]): BackTarget | null {
  const place = locate(trail.at(-1) ?? "");
  return place && { href: withTrail(place.href, trail.slice(0, -1)), label: place.route.label, pathname: place.pathname };
}

/** Chemin qui décide de l'onglet allumé : celui où le parcours a commencé. Les Réglages n'en ont pas. */
export function tabPathname(pathname: string, trail: readonly string[]): string {
  if (pathname === "/plus") return pathname;
  const start = trail.map((step) => locate(step)!.pathname).find((path) => path !== "/plus");
  return start ?? pathname;
}
