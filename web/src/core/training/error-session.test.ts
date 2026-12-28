import { describe, expect, it } from "vitest";
import { composeErrorSession, estimateMinutes, rankWeaknesses, severityOf, weaknessOf, type ErrorCard, type PlayedMove } from "./error-session";

const NOW = new Date("2026-12-28T12:00:00Z");
const DAY_END = new Date("2026-12-29T00:00:00Z");
const DAY = 24 * 60 * 60 * 1000;
let serial = 0;

function card(over: Partial<ErrorCard> = {}): ErrorCard {
  serial += 1;
  return {
    id: `c${String(serial).padStart(3, "0")}`,
    gameId: `g${serial}`,
    deck: "positional_mistakes",
    quality: "inaccuracy",
    phase: "middlegame",
    mateMissed: false,
    motifs: [],
    audited: true,
    occurredAt: new Date(NOW.getTime() - DAY),
    state: 0,
    due: NOW,
    lapses: 0,
    ...over,
  };
}
/** Points faibles si chaque carte venait d'un coup joué identique. */
const rank = (cards: ErrorCard[]) => rankWeaknesses(cards.map((c) => ({ ...c, audited: undefined })) as unknown as PlayedMove[], cards, NOW);
const compose = (cards: ErrorCard[]) => composeErrorSession(cards, rank(cards), NOW, DAY_END);
const many = (count: number, over: Partial<ErrorCard> = {}) => Array.from({ length: count }, () => card(over));

describe("weaknessOf / severityOf", () => {
  it("range un mat manqué avant le motif, et le motif avant la phase", () => {
    expect(weaknessOf(card({ mateMissed: true, motifs: ["fork"] }))).toBe("missed_mate");
    expect(weaknessOf(card({ motifs: ["fork"], phase: "endgame" }))).toBe("fork");
    expect(weaknessOf(card({ phase: "endgame" }))).toBe("endgame");
    expect(weaknessOf(card())).toBe("positional");
    expect(weaknessOf(card({ detail: "lost_material" }))).toBe("lost_material");
  });

  it("un coup correct n'est pas une erreur, sauf si l'audit l'a confirmée", () => {
    expect(severityOf(card({ quality: "okay", motifs: ["fork"], audited: false }))).toBe(0);
    expect(severityOf(card({ quality: "okay", audited: true }))).toBe(0.5);
    expect(severityOf(card({ quality: "blunder" }))).toBe(3);
  });
});

describe("rankWeaknesses", () => {
  it("ignore les coups corrects et classe par coût", () => {
    const cards = [...many(20, { quality: "okay", motifs: ["discovered_attack"], audited: false }), ...many(2, { quality: "blunder", phase: "endgame" }), ...many(3)];
    expect(rank(cards).map((w) => [w.id, w.errors])).toEqual([["endgame", 2], ["positional", 3]]);
  });

  it("les erreurs récentes pèsent plus que les anciennes", () => {
    const cards = [...many(5, { phase: "endgame", occurredAt: new Date(NOW.getTime() - 120 * DAY) }), ...many(2)];
    expect(rank(cards)[0].id).toBe("positional");
  });

  it("compte les parties distinctes et les erreurs déjà travaillées", () => {
    const cards = [card({ gameId: "a" }), card({ gameId: "a", state: 2 }), card({ gameId: "b" })];
    expect(rank(cards)).toEqual([{ id: "positional", errors: 3, games: 2, practiced: 1 }]);
  });

  it("n'affiche une erreur isolée que s'il n'y a rien d'autre", () => {
    expect(rank([card({ motifs: ["pin"] })]).map((w) => w.id)).toEqual(["pin"]);
    expect(rank([card({ motifs: ["pin"], quality: "blunder" }), ...many(2)]).map((w) => w.id)).toEqual(["positional"]);
  });
});

describe("composeErrorSession", () => {
  it("répartit les nouvelles erreurs entre les points faibles", () => {
    const cards = [...many(9, { quality: "blunder" }), ...many(6, { phase: "endgame" }), ...many(3, { motifs: ["fork"] })];
    const byId = new Map(cards.map((c) => [c.id, weaknessOf(c)]));
    const kinds = compose(cards).map((id) => byId.get(id));
    expect(kinds).toEqual(["positional", "endgame", "positional", "fork", "positional", "endgame"]);
  });

  it("place les révisions dues d'abord, sans étouffer les nouvelles erreurs", () => {
    const due = many(10, { state: 2, due: new Date(NOW.getTime() - DAY) });
    const later = card({ state: 2, due: new Date(NOW.getTime() + 5 * DAY) });
    const session = compose([...many(10), ...due, later]);
    expect(session.slice(0, 4)).toEqual(due.slice(0, 4).map((c) => c.id));
    expect(session).toHaveLength(6);
    expect(session.slice(4).every((id) => !due.some((c) => c.id === id))).toBe(true);
    expect(session).not.toContain(later.id);
  });

  it("ne prend pas plus de deux erreurs nouvelles dans la même partie", () => {
    const cards = [...many(5, { gameId: "same", quality: "blunder" }), ...many(4)];
    const same = new Set(cards.slice(0, 5).map((c) => c.id));
    expect(compose(cards).filter((id) => same.has(id))).toHaveLength(2);
  });

  it("complète avec les occasions manquées seulement en dernier, sans doublon", () => {
    const minor = many(10, { quality: "okay", motifs: ["fork"] });
    const real = many(2);
    const session = compose([...minor, ...real]);
    expect(new Set(session.slice(0, 2))).toEqual(new Set(real.map((c) => c.id)));
    expect(new Set(session).size).toBe(6);
  });

  it("ne sert jamais une nouvelle carte pas encore contrôlée", () => {
    const checked = many(3);
    const session = compose([...many(8, { quality: "blunder", audited: false }), ...checked]);
    expect(new Set(session)).toEqual(new Set(checked.map((c) => c.id)));
  });

  it("reste vide sans carte", () => {
    expect(compose([])).toEqual([]);
    expect(estimateMinutes(6)).toBe(9);
  });
});
