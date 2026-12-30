import { expect, it } from "vitest";
import { composeErrorSession } from "./error-session";
import { canTestIdea, pendingIdeas, retainedSince, type IdeaCard } from "./idea-test";

const day = (n: number) => new Date(Date.UTC(2026, 11, n));
const NOW = day(20);
let serial = 0;
function card(over: Partial<IdeaCard> = {}): IdeaCard {
  serial += 1;
  return {
    id: `c${serial}`, gameId: `g${serial}`, deck: "missed_tactics", quality: "inaccuracy", phase: "middlegame", mateMissed: false, motifs: ["fork"], audited: true,
    occurredAt: day(1), state: 0, due: NOW, lapses: 0, retainedAt: null, testedAt: null, ...over,
  };
}
const retained = (at: Date, over: Partial<IdeaCard> = {}) => card({ state: 2, due: day(40), retainedAt: at, ...over });
const compose = (cards: IdeaCard[]) => composeErrorSession(cards, [], NOW, day(21), pendingIdeas(cards), canTestIdea);

it("retainedSince : le début de la période en cours, pas la dernière révision", () => {
  const logs = [0, 1, 2, 2].map((state, index) => ({ state, at: day(index + 1) }));
  expect(retainedSince(2, logs)).toEqual(day(2));
  expect(retainedSince(3, logs)).toBeNull();
  // Oubliée puis retenue à nouveau : la vérification repart de là.
  expect(retainedSince(2, [...logs, { state: 3, at: day(9) }])).toEqual(day(9));
  expect(retainedSince(2, [{ state: 0, at: day(1) }])).toEqual(day(1));
});

it("une carte retenue demande une vérification, et une seule", () => {
  const source = retained(day(10));
  expect(pendingIdeas([source, card()])).toMatchObject([{ id: "fork", source: { id: source.id } }]);
  expect(pendingIdeas([source, card({ state: 1, testedAt: day(11) })])).toEqual([]);
  // Une autre carte retenue depuis : à vérifier de nouveau.
  expect(pendingIdeas([source, card({ state: 1, testedAt: day(11) }), retained(day(12))])).toHaveLength(1);
  expect(pendingIdeas([card({ state: 1 }), card()])).toEqual([]);
});

it("écarte les catégories sans idée commune", () => {
  expect(pendingIdeas([retained(day(10), { motifs: [], phase: "endgame" }), retained(day(10), { motifs: [], detail: "wasted_advantage" })])).toEqual([]);
});

it("la séance place une seule vérification, après les révisions, tirée d'une autre partie", () => {
  const source = retained(day(10));
  const sameGame = card({ gameId: source.gameId, quality: "blunder" });
  const other = card();
  const unchecked = card({ audited: false });
  const review = card({ state: 1, motifs: ["pin"] });
  const heavy = card({ quality: "blunder", motifs: ["skewer"] });
  expect(compose([source, sameGame, other, unchecked, review, heavy]).slice(0, 2)).toEqual([review.id, other.id]);
  // Rien à servir pour l'idée la plus ancienne : la suivante prend sa place.
  const mate = card({ mateMissed: true });
  expect(compose([source, sameGame, retained(day(12), { mateMissed: true }), mate, heavy])[0]).toBe(mate.id);
});
