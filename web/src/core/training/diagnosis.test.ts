import { describe, expect, it } from "vitest";
import { AREAS, diagnose, measureGame, type AreaId, type DiagnosedGame, type Duel, type FinishedGame, type GameMove } from "./diagnosis";

const NOTHING: Duel = { player: { sum: 0, weight: 0 }, opponent: { sum: 0, weight: 0 } };
const empty = () => Object.fromEntries([...AREAS, "endgame_any_clock"].map((id) => [id, NOTHING])) as DiagnosedGame;
const duel = (player: number, opponent: number): Duel => ({ player: { sum: player, weight: 1 }, opponent: { sum: opponent, weight: 1 } });
/** Une partie par écart, avec un peu de bruit. */
const games = (id: AreaId, gaps: readonly number[]) => gaps.map((gap, i): DiagnosedGame => ({ ...empty(), [id]: duel(10 + gap + (i % 2 ? 3 : -3), 10) }));
const repeat = (count: number, gap: number) => Array.from({ length: count }, () => gap);
const statusOf = (id: AreaId, played: readonly DiagnosedGame[]) => diagnose(played).areas.find((area) => area.id === id)!.status;

describe("diagnose", () => {
  it("annonce une faiblesse ou un point fort quand l'écart est net dans les deux moitiés", () => {
    expect(statusOf("opening_time", games("opening_time", repeat(40, 5)))).toBe("weak");
    expect(statusOf("opening_time", games("opening_time", repeat(40, -5)))).toBe("strong");
    expect(statusOf("opening_time", games("opening_time", repeat(40, 0.5)))).toBe("unproven");
    expect(statusOf("opening_time", games("opening_time", repeat(40, -0.5)))).toBe("even");
    expect(statusOf("opening_time", games("opening_time", repeat(19, 5)))).toBe("rare");
  });

  it("écarte un écart qui n'existe que dans une moitié des parties", () => {
    expect(statusOf("opening", games("opening", [...repeat(20, 12), ...repeat(20, -1)]))).toBe("unproven");
  });

  it("ne prend pas une seule mauvaise partie pour une faiblesse", () => {
    const calm = Array.from({ length: 40 }, (): DiagnosedGame => ({ ...empty(), middlegame: { player: { sum: 20, weight: 10 }, opponent: { sum: 20, weight: 10 } } }));
    const awful: DiagnosedGame = { ...empty(), middlegame: { player: { sum: 400, weight: 10 }, opponent: { sum: 20, weight: 10 } } };
    expect(statusOf("middlegame", [...calm, awful])).toBe("unproven");
  });

  it("reconnaît une finale qui ne semble faible que faute de temps", () => {
    const played = games("endgame", repeat(30, -0.5));
    expect(statusOf("endgame", played)).toBe("even");
    expect(statusOf("endgame", played.map((game) => ({ ...game, endgame_any_clock: duel(14, 10) })))).toBe("time");
  });

  it("place les faiblesses en premier, la plus nette d'abord", () => {
    const played = repeat(40, 0).map((_, i): DiagnosedGame => {
      const noise = i % 2 ? 3 : -3;
      return { ...empty(), opening: duel(14 + noise, 10), low_clock: duel(19 + noise, 10), middlegame: duel(4 + noise, 10) };
    });
    const { games: count, areas } = diagnose(played);
    expect(count).toBe(40);
    expect(areas.slice(0, 3).map(({ id, status }) => [id, status])).toEqual([["low_clock", "weak"], ["opening", "weak"], ["middlegame", "strong"]]);
    expect(areas[0]).toEqual({ id: "low_clock", status: "weak", player: 19, opponent: 10, games: 40 });
    expect(diagnose([]).areas.every(({ status, player }) => status === "rare" && player === null)).toBe(true);
  });
});

describe("measureGame", () => {
  /** Le joueur a les Noirs. Évaluations du point de vue des Blancs. */
  const move = (ply: number, over: Partial<GameMove> = {}): GameMove => ({
    ply, side: ply % 2 ? "w" : "b", byPlayer: ply % 2 === 0, phase: "middlegame", quality: "okay", cpBefore: 0, mateBefore: null, cpAfter: 0, mateAfter: null, motifs: [], clockMs: 200_000, thinkSeconds: 2, ...over,
  });
  const game = (moves: GameMove[], over: Partial<FinishedGame> = {}): FinishedGame => ({ timeControl: "300", playerColor: "b", result: "1-0", lostOnTime: { player: false, opponent: false }, moves, ...over });

  it("donne à chaque camp ses propres coups, et sépare le manque de temps", () => {
    const measured = measureGame(
      game([
        move(1, { phase: "endgame", cpAfter: -100 }),
        move(2, { phase: "endgame", cpAfter: 100 }),
        move(3, { phase: "endgame", clockMs: 20_000 }),
        move(4, { phase: "endgame", clockMs: 20_000, cpAfter: 300 }),
        // Partie déjà jouée : ne compte pas.
        move(6, { phase: "endgame", cpBefore: 2000, cpAfter: 3000 }),
      ]),
      true,
    );
    expect(measured.endgame.player.weight).toBe(1);
    expect(measured.endgame.player.sum).toBeCloseTo(measured.endgame.opponent.sum);
    expect(measured.endgame.player.sum).toBeGreaterThan(5);
    expect(measured.endgame_any_clock.player.weight).toBe(2);
    expect(measured.low_clock.player.weight).toBe(1);
    expect(measured.low_clock.opponent).toEqual({ sum: 0, weight: 1 });
    expect(measured.opening_time).toEqual(NOTHING);
  });

  it("compte pour les deux camps les erreurs non punies et les avantages gâchés", () => {
    const measured = measureGame(
      game([
        // Les Blancs se trompent, les Noirs ne punissent pas ; puis l'inverse, mais les Blancs punissent et gagnent.
        move(1, { cpAfter: -500 }),
        move(2, { cpBefore: -500, cpAfter: 0 }),
        move(3),
        move(4, { cpAfter: 500 }),
        move(5, { cpBefore: 500, cpAfter: 500 }),
      ]),
      true,
    );
    // Ne pas punir est aussi une erreur : les Blancs ont eu deux occasions.
    expect(measured.missed_mistakes).toEqual({ player: { sum: 1, weight: 1 }, opponent: { sum: 0, weight: 2 } });
    expect(measured.wasted_advantage).toEqual({ player: { sum: 1, weight: 1 }, opponent: { sum: 0, weight: 1 } });
  });

  it("mesure le temps d'ouverture à la cadence demandée, et les chutes de pendule", () => {
    const moves = Array.from({ length: 32 }, (_, i) => move(i + 1, { thinkSeconds: i % 2 ? 4 : 2 }));
    const played = game(moves, { lostOnTime: { player: true, opponent: false } });
    expect(measureGame(played, true).opening_time).toEqual(duel(60, 30));
    expect(measureGame(played, false).opening_time).toEqual(NOTHING);
    expect(measureGame(played, true).lost_on_time).toEqual(duel(1, 0));
    expect(measureGame({ ...played, timeControl: null }, false).lost_on_time).toEqual(NOTHING);
  });
});
