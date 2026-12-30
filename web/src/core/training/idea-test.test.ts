import { expect, it } from "vitest";
import { composeErrorSession } from "./error-session";
import { canTestIdea, pendingIdeas, readIdeaProgress, retainedSince, type IdeaCard } from "./idea-test";

const day = (n: number) => new Date(Date.UTC(2026, 11, n));
const NOW = day(20);
let serial = 0;
function card(over: Partial<IdeaCard> = {}): IdeaCard {
  serial += 1;
  return {
    id: `c${serial}`, gameId: `g${serial}`, deck: "missed_tactics", quality: "inaccuracy", phase: "middlegame", mateMissed: false, motifs: ["fork"], audited: true,
    occurredAt: day(1), state: 0, due: NOW, lapses: 0, retainedAt: null, test: null, ...over,
  };
}
const retained = (at: Date, over: Partial<IdeaCard> = {}) => card({ state: 2, due: day(40), retainedAt: at, ...over });
const compose = (cards: IdeaCard[]) => composeErrorSession(cards, [], NOW, day(21), pendingIdeas(cards, NOW), canTestIdea);
const tested = (on: number, isFound: boolean, over: Partial<IdeaCard> = {}) => card({ state: 1, test: { at: day(on), isFound }, ...over });
const pending = (cards: IdeaCard[]) => pendingIdeas(cards, NOW).map(({ id }) => id);

it("retainedSince : le début de la période en cours, pas la dernière révision", () => {
  const logs = [0, 1, 2, 2].map((state, index) => ({ state, at: day(index + 1) }));
  expect(retainedSince(2, logs)).toEqual(day(2));
  expect(retainedSince(3, logs)).toBeNull();
  // Oubliée puis retenue à nouveau : la vérification repart de là.
  expect(retainedSince(2, [...logs, { state: 3, at: day(9) }])).toEqual(day(9));
  expect(retainedSince(2, [{ state: 0, at: day(1) }])).toEqual(day(1));
});

it("vérifie une idée chaque jour jusqu'à deux réussites de suite, puis à chaque carte retenue", () => {
  const source = retained(day(10));
  expect(pendingIdeas([source, card()], NOW)).toMatchObject([{ id: "fork", source: { id: source.id } }]);
  expect(pending([card({ state: 1 }), card()])).toEqual([]);
  expect(pending([source, tested(20, false)])).toEqual([]); // déjà vérifiée aujourd'hui
  expect(pending([source, tested(19, false)])).toEqual(["fork"]);
  expect(pending([source, tested(19, true)])).toEqual(["fork"]);
  expect(pending([source, tested(18, true), tested(19, true)])).toEqual([]);
  expect(pending([source, tested(17, true), tested(18, true), tested(19, false)])).toEqual(["fork"]);
  expect(pending([source, tested(11, true), tested(12, true), retained(day(13))])).toEqual(["fork"]);
  // L'idée qui attend depuis le plus longtemps passe d'abord.
  expect(pending([source, tested(19, false), retained(day(15), { motifs: ["pin"] })])).toEqual(["pin", "fork"]);
});

it("dit où en est chaque idée travaillée", () => {
  const status = (cards: IdeaCard[]) => readIdeaProgress(cards).map((idea) => idea.status);
  expect(status([card()])).toEqual([]);
  expect(status([card({ state: 1 })])).toEqual(["learning"]);
  expect(status([retained(day(10))])).toEqual(["position"]);
  expect(status([retained(day(10)), tested(11, true)])).toEqual(["position"]);
  expect(status([retained(day(10)), tested(11, true), tested(12, false)])).toEqual(["missed"]);
  expect(readIdeaProgress([retained(day(10)), tested(11, false), tested(12, true), tested(13, true), card()])).toEqual([
    { id: "fork", status: "acquired", positions: { retained: 1, worked: 4 }, tests: { found: 2, total: 3 }, hasFreshCard: true },
  ]);
  const source = retained(day(10));
  expect(readIdeaProgress([source, card({ gameId: source.gameId })])[0].hasFreshCard).toBe(false);
});

it("écarte les catégories sans idée commune", () => {
  expect(pendingIdeas([retained(day(10), { motifs: [], phase: "endgame" }), retained(day(10), { motifs: [], detail: "wasted_advantage" })], NOW)).toEqual([]);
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
