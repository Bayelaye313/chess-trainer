import { describe, expect, it } from "vitest";
import { AREAS, type Area, type AreaId, type DiagnosedGame, type Duel } from "./diagnosis";
import { choosePriority, followUp, MIN_PRACTICE_DAYS, STUCK_MIN_GAMES, type FollowUp } from "./follow-up";

const duel = (player: number, opponent: number, weight = 1): Duel => ({ player: { sum: player, weight }, opponent: { sum: opponent, weight } });
/** Écart de temps d'ouverture, avec du bruit ; `loss` : ce que valent les coups d'ouverture. */
const played = (count: number, gap: number, loss = 0) =>
  Array.from({ length: count }, (_, i): DiagnosedGame => {
    const noise = i % 2 ? 8 : -8;
    return { ...(Object.fromEntries([...AREAS, "endgame_any_clock"].map((id) => [id, duel(0, 0, 0)])) as DiagnosedGame), opening_time: duel(60 + gap + noise, 60), opening: duel(2 + loss + noise / 8, 2) };
  });
const stage = (before: DiagnosedGame[], after: DiagnosedGame[], days = MIN_PRACTICE_DAYS) => followUp("opening_time", before, after, days).stage;
const slow = played(60, 26);

describe("followUp", () => {
  it("attend assez de parties avant de parler", () => {
    expect(stage(slow, played(19, 0))).toBe("running");
    expect(stage(slow, played(STUCK_MIN_GAMES - 1, 26))).toBe("running");
    expect(stage(slow, [])).toBe("running");
  });

  it("distingue réglé, en progrès et toujours là", () => {
    expect(stage(slow, played(50, 0))).toBe("fixed");
    expect(stage(slow, played(50, 18))).toBe("better");
    expect(stage(slow, played(50, 26))).toBe("stuck");
    expect(stage(slow, played(50, 26), MIN_PRACTICE_DAYS - 1)).toBe("unpracticed");
    // Ni l'un ni l'autre : l'écart restant est trop proche de la moitié.
    expect(stage(played(60, 6), played(50, 3))).toBe("running");
  });

  it("ne félicite pas un joueur qui va plus vite en jouant plus mal", () => {
    expect(stage(slow, played(50, 0, 3))).toBe("spoiled");
  });

  it("juge le niveau récent : une rechute se voit", () => {
    expect(stage(slow, [...played(100, 0), ...played(100, 26)])).toBe("stuck");
  });

  it("n'annonce aucun progrès sans vrai point de départ", () => {
    expect(stage(played(10, 26), played(60, 0))).toBe("running");
    expect(followUp("opening_time", [], played(60, 26), 9)).toMatchObject({ stage: "stuck", before: null, games: 60 });
  });
});

it("la priorité est le point faible le plus net qui n'est pas réglé", () => {
  const area = (id: AreaId, status: Area["status"]): Area => ({ id, status, player: 1, opponent: 1, games: 50 });
  const fixed = (id: AreaId, at: FollowUp["stage"] = "fixed"): FollowUp => ({ id, stage: at, games: 50, practiceDays: 9, before: null, after: null });
  const areas = [area("opening_time", "weak"), area("low_clock", "weak"), area("opening", "even")];
  expect(choosePriority(areas, [])?.id).toBe("opening_time");
  expect(choosePriority(areas, [fixed("opening_time", "stuck")])?.id).toBe("opening_time");
  expect(choosePriority(areas, [fixed("opening_time")])?.id).toBe("low_clock");
  expect(choosePriority(areas, [fixed("opening_time"), fixed("low_clock")])).toBeNull();
});
