import { expect, it } from "vitest";
import { botLikeOpponent, suggestBot, toBotScale, type PlatformRating } from "./suggested-bot";

const level = (source: PlatformRating["source"], timeControl: string | null, rating: number): PlatformRating => ({ source, timeControl, rating });

it("ramène chaque classement à l'échelle des bots", () => {
  expect(toBotScale(level("chesscom", "300", 1000))).toBe(1425);
  expect(toBotScale(level("chesscom", "600", 1255))).toBe(1425);
  expect(toBotScale(level("lichess", "600+5", 1615))).toBe(1425);
  expect(toBotScale(level("chesscom", "180+2", 1100))).toBe(1490);
  // Le blitz Lichess est déjà cette échelle, aux deux bouts aussi.
  for (const rating of [600, 1290, 1500, 2340, 2700]) expect(toBotScale(level("lichess", "300+3", rating))).toBe(rating);
});

it("range la cadence comme chaque site", () => {
  // 5+5 : blitz chez Chess.com, rapide chez Lichess.
  expect(toBotScale(level("chesscom", "300+5", 1000))).toBe(1425);
  expect(toBotScale(level("lichess", "300+5", 1615))).toBe(1425);
  // Correspondance ou cadence inconnue : parties lentes.
  for (const timeControl of ["1/86400", "-", null]) expect(toBotScale(level("chesscom", timeControl, 1255))).toBe(1425);
});

it("propose le bot humain le plus proche, jamais Stockfish", () => {
  const bots = (rating: number) => suggestBot(level("lichess", "180", rating));
  expect([300, 700, 900, 1100, 1400, 1700, 1800, 2100, 2250, 3100].map(bots)).toEqual(["poussin", "poussin", "apprenti", "amateur", "club", "club", "champion", "champion", "expert", "expert"]);
  // 900 en blitz sur Chess.com : un joueur de club sur l'échelle des bots, pas un débutant.
  expect(suggestBot(level("chesscom", "300", 900))).toBe("club");
  expect(suggestBot(level("chesscom", "600", 400))).toBe("apprenti");
  expect(suggestBot(level("chesscom", "600", 2306))).toBe("expert");
});

it("ne baisse jamais quand le classement monte", () => {
  for (const [source, timeControl] of [["chesscom", "300"], ["chesscom", "600"], ["lichess", "600"]] as const) {
    const scaled = Array.from({ length: 60 }, (_, index) => toBotScale(level(source, timeControl, 100 + index * 50)));
    expect(scaled).toEqual(scaled.toSorted((a, b) => a - b));
  }
});

it("remplace un adversaire par le bot de son niveau, converti depuis son site", () => {
  const bot = (source: "chesscom" | "lichess" | "local", opponentRating: number | null) => botLikeOpponent({ source, timeControl: "300", opponentRating });
  expect([bot("chesscom", 1000), bot("lichess", 1100), bot("lichess", 2700)]).toEqual(["club", "amateur", "expert"]);
  expect([bot("chesscom", null), bot("local", 2000)]).toEqual(["club", "club"]);
});
