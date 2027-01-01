import { describe, expect, it } from "vitest";
import { BOT_PROFILES, getBotProfile, pickMoveLimit } from "./bot-profiles";

describe("getBotProfile", () => {
  it("retrouve chacun des profils par id", () => {
    for (const profile of BOT_PROFILES) {
      expect(getBotProfile(profile.id)).toBe(profile);
    }
  });

  it("rejette un id inconnu", () => {
    // @ts-expect-error id volontairement invalide
    expect(() => getBotProfile("grand-maitre")).toThrow();
  });
});

describe("BOT_PROFILES", () => {
  it("va du plus faible au plus fort, dès 600 environ", () => {
    const elos = BOT_PROFILES.map((profile) => profile.nominalElo);
    expect(elos).toEqual([...elos].sort((a, b) => a - b));
    expect(elos[0]).toBeLessThanOrEqual(700);
  });

  it("n'utilise UCI_Elo qu'au-dessus de son plancher réel, et affaiblit autrement en dessous", () => {
    for (const profile of BOT_PROFILES) {
      if (profile.elo !== null) expect(profile.elo).toBeGreaterThanOrEqual(1320);
      expect(profile.weakPlay !== null).toBe(profile.nominalElo < 1320);
    }
  });
});

describe("jeu humain", () => {
  it("tous les bots sauf Stockfish jouent comme un humain, de plus en plus fort et attentif", () => {
    expect(BOT_PROFILES.filter((profile) => !profile.human).map((profile) => profile.id)).toEqual(["stockfish"]);
    const humans = BOT_PROFILES.flatMap((profile) => (profile.human ? [profile.human] : []));
    for (let i = 1; i < humans.length; i += 1) {
      expect(humans[i].rating).toBeGreaterThan(humans[i - 1].rating);
      expect(humans[i].vigilance).toBeGreaterThanOrEqual(humans[i - 1].vigilance);
    }
  });

  it("dès le Club, chaque coup est relu", () => {
    expect(getBotProfile("club").human!.vigilance).toBe(1);
    expect(getBotProfile("champion").human!.vigilance).toBe(1);
    expect(getBotProfile("expert").human!.vigilance).toBe(1);
  });
});

describe("pickMoveLimit", () => {
  it("renvoie une profondeur fixe pour Stockfish, sans borne de temps", () => {
    const stockfish = getBotProfile("stockfish");
    const limit = pickMoveLimit(stockfish);
    expect(limit).toEqual({ depth: 16 });
  });

  it("tire un movetime dans la fenêtre du profil pour les bots bridés", () => {
    const club = getBotProfile("club");
    const [min, max] = club.thinkTimeRangeMs!;
    for (let i = 0; i < 50; i += 1) {
      const limit = pickMoveLimit(club);
      expect(limit.depth).toBeUndefined();
      expect(limit.movetimeMs).toBeGreaterThanOrEqual(min);
      expect(limit.movetimeMs).toBeLessThanOrEqual(max);
    }
  });
});
