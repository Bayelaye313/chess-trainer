import { describe, expect, it } from "vitest";
import type { MaterialReason } from "@/core/analysis/fault-reason";
import { describeRepeat, familyOf } from "./fault-repeat";

const reason = (over: Partial<MaterialReason>): MaterialReason => ({ kind: "loses", lost: ["n"], gained: [], promotes: false, moves: 0, instead: null, isPartial: false, ...over });

describe("familyOf", () => {
  it("rapproche les fautes qui coûtent la même chose", () => {
    expect(familyOf(reason({}))).toBe("loses_at_once");
    expect(familyOf(reason({ lost: ["r"], gained: ["b"], moves: 2 }))).toBe("loses_later");
    expect(familyOf(reason({ lost: ["p"] }))).toBe("loses_pawn");
    expect(familyOf(reason({ lost: ["q"], gained: ["p"], promotes: true }))).toBe("lets_queen");
    expect(familyOf(reason({ kind: "missed_gain", lost: [], gained: ["q"] }))).toBe("missed_gain");
    expect(familyOf({ kind: "mated" })).toBe("mated");
  });

  it("ne compare pas une faute que le matériel n'explique pas", () => {
    expect(familyOf({ kind: "unclear" })).toBeNull();
    expect(familyOf(null)).toBeNull();
  });
});

describe("describeRepeat", () => {
  const say = (games: number, compared = 30) => describeRepeat({ family: "loses_at_once", games, compared });

  it("distingue l'habitude, l'erreur occasionnelle et l'erreur isolée", () => {
    expect(say(6)).toEqual({ isRepeated: true, title: "Une erreur que tu répètes", text: "Perdre une pièce dès la réponse de ton adversaire : c'est aussi arrivé dans 6 de tes 30 autres parties les plus récentes." });
    expect(say(5)).toMatchObject({ isRepeated: true });
    expect(say(4)).toMatchObject({ isRepeated: false, title: "Une erreur occasionnelle" });
    expect(say(2, 10)).toMatchObject({ isRepeated: true });
    expect(say(0)).toMatchObject({ isRepeated: false, title: "Une erreur isolée" });
  });

  it("se tait avec trop peu de parties", () => {
    expect(say(9, 9)).toBeNull();
    expect(say(0, 9)).toBeNull();
  });
});
