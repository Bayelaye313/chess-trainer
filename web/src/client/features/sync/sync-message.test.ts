import { expect, it } from "vitest";
import { syncMessage } from "./sync-message";

it("propose le moment à rejouer, sinon dit ce qu'il en est", () => {
  const moment = { gameId: "g1", opponentName: "Zoé", ply: 45, before: 68.2, after: 21.4 };
  expect(syncMessage(1, { moment })).toEqual({
    message: "Nouvelle partie analysée. Un moment à rejouer contre Zoé : au coup 23, tes chances de gain sont passées de 68\u00a0% à 21\u00a0%.",
    action: { href: "/debrief?partie=g1", label: "Le rejouer" },
  });
  expect(syncMessage(2, { moment: null })).toEqual({ message: "2 nouvelles parties analysées : aucune vraie faute à revoir, bien joué." });
  expect(syncMessage(2, null).action).toBeUndefined();
});
