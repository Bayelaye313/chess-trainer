import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { backTarget, linkFrom, readTrail, tabPathname, withTrail } from "./trail";

const split = (href: string) => {
  const url = new URL(href, "http://local");
  const trail = readTrail(url.searchParams);
  url.searchParams.delete("de");
  return { here: url.pathname + url.search, pathname: url.pathname, trail };
};
/** Suit une suite de liens et rend l'adresse obtenue. */
const walk = (start: string, ...targets: string[]) =>
  targets.reduce((href, target) => {
    const { here, trail } = split(href);
    return linkFrom(here, trail, target);
  }, start);
const tabOf = (href: string) => tabPathname(split(href).pathname, split(href).trail);

describe("fil d'Ariane", () => {
  it("garde l'onglet Ouvertures jusqu'à l'analyse, et refait le chemin inverse pas à pas", () => {
    const steps = ["/ouvertures/caro-kann?onglet=parties", "/rapport/ouvertures/caro-kann", "/analyse/42?course=caro-kann&reviewPly=9"];
    const report = walk(steps[0], steps[1]);
    const game = walk(report, steps[2]);
    expect(tabOf(game)).toBe("/ouvertures/caro-kann");
    const back = backTarget(split(game).trail)!;
    expect(back).toMatchObject({ href: report, label: "Mes parties dans le cours" });
    expect(backTarget(split(back.href).trail)).toMatchObject({ href: steps[0], label: "L'ouverture" });
    expect(backTarget(split(steps[0]).trail)).toBeNull();
  });

  it("n'écrit rien quand le retour par défaut mène déjà au bon endroit", () => {
    expect(walk("/ouvertures", "/ouvertures/caro-kann")).toBe("/ouvertures/caro-kann");
    expect(walk("/ouvertures/caro-kann", "/ouvertures/caro-kann/cours")).toBe("/ouvertures/caro-kann/cours");
    expect(walk("/rapport?onglet=ouvertures", "/rapport/ouvertures/caro-kann")).toBe("/rapport/ouvertures/caro-kann");
  });

  it("retient l'état de la page quittée", () => {
    expect(backTarget(split(walk("/parties?page=3", "/analyse/42")).trail)?.href).toBe("/parties?page=3");
  });

  it("ne tourne pas en boucle entre le cours et le rapport", () => {
    const once = walk("/ouvertures/caro-kann", "/ouvertures/caro-kann/cours", "/rapport/ouvertures/caro-kann");
    expect(walk(once, "/ouvertures/caro-kann/cours", "/rapport/ouvertures/caro-kann")).toBe(once);
  });

  it("passe d'une partie à sa voisine sans perdre l'origine", () => {
    const first = walk("/", "/analyse/1");
    expect(split(walk(first, "/analyse/2")).trail).toEqual(["/"]);
  });

  it("repart de zéro en ouvrant l'accueil d'un onglet", () => {
    expect(walk("/", "/analyse/1", "/jouer?rejouer=1")).toBe("/jouer?rejouer=1");
    expect(walk("/analyse/1", "/apprendre")).toBe("/apprendre");
    expect(split(walk("/analyse/1", "/apprendre?themeId=fork")).trail).toEqual(["/analyse/1"]);
  });

  it("garde l'ancre après le fil", () => {
    expect(walk("/jouer", "/plus#plan")).toBe("/plus?de=%2Fjouer#plan");
    expect(tabOf("/plus?de=%2Fjouer")).toBe("/plus");
  });

  it("ignore une adresse externe, inconnue ou piégée", () => {
    for (const bad of ["https://mal.example", "//mal.example", "/\\mal.example", "javascript:alert(1)", "/inconnue", ""]) {
      expect(readTrail(new URLSearchParams({ de: bad }))).toEqual([]);
    }
    expect(linkFrom("/admin", [], "/analyse/1")).toBe("/analyse/1");
    expect(withTrail("https://mal.example", ["/"])).toBe("https://mal.example");
  });

  it("connaît toutes les pages de l'application", () => {
    const files = readdirSync("src/app/(app)", { recursive: true, encoding: "utf8" }).map((file) => `/${file.replaceAll("\\", "/")}`);
    const pages = files.filter((file) => file.endsWith("/page.tsx")).map((file) => file.replace(/\/page\.tsx$/, "").replace(/\[\w+\]/g, "x") || "/");
    expect(pages.length).toBeGreaterThan(15);
    expect(pages.filter((page) => readTrail(new URLSearchParams({ de: page })).length === 0)).toEqual([]);
  });
});
