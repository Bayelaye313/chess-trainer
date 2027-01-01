import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { notFound } from "next/navigation";
import { EsportCanvas } from "@/components/ui/esport-page";
import { GameReviewScreen, type GameDeviation } from "@/client/features/games/game-review-screen";
import { getCourseGameContext } from "@/server/queries/course-games";
import { getAdjacentGameIds, getGameDetail } from "@/server/queries/games";
import { getGameOpeningDeviation } from "@/server/queries/opening-mistakes";
import { getOpeningDetail } from "@/server/queries/openings";
import { getQueenNote } from "@/server/queries/queen-effect";

export const metadata: Metadata = { title: "Revue de partie" };

export default async function GameDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  /**
   * `?openingId=&ply=` : lien depuis le journal « Erreurs d'ouverture »
   * (`OpeningMistakesHub`) — ouvre directement cette partie au coup exact où
   * elle a quitté la théorie de `openingId`. Résolu ici plutôt que passé tel
   * quel : le coup théorique attendu est recalculé côté serveur depuis le
   * catalogue (`getOpeningDetail`), jamais fait confiance à des paramètres
   * d'URL qui pourraient être périmés ou trafiqués.
   * `?course=<id>` : lien depuis « Rapport › ouverture » — la déviation vient
   * du cours commenté de cette ouverture (`getCourseGameContext`, recalculée
   * ici) et ◀ ▶ parcourent les seules parties de cette ouverture.
   */
  searchParams: Promise<{ openingId?: string; ply?: string; reviewPly?: string; course?: string }>;
}) {
  const { id: userId } = await requireUser();
  const { id } = await params;
  const { openingId, ply, reviewPly, course } = await searchParams;
  const detail = await getGameDetail(userId, id);
  if (!detail) notFound();

  // Les paramètres explicites (venus du journal « Erreurs d'ouverture »)
  // restent prioritaires et se résolvent sans I/O (catalogue statique) ;
  // sans eux, la détection automatique (`getGameOpeningDeviation`) tourne
  // pour que TOUTE partie ouverte affiche sa déviation, pas seulement celles
  // déjà cataloguées dans le journal — voir le docstring du Coach
  // (`buildCoachMessage`, `coach-narrative.ts`).
  const courseContext = course ? await getCourseGameContext(userId, course, id) : null;
  const courseDeviation = courseContext?.deviation ? { ...courseContext.deviation, openingName: courseContext.openingName } : null;
  // Le cours fait foi quand la partie en relève : sans déviation au cours, pas de bulle tirée d'une autre source.
  const deviation = courseContext ? courseDeviation : (resolveDeviation(openingId, ply) ?? (await getGameOpeningDeviation(userId, id)));
  // Voisines chronologiques, pour la navigation ◀ Précédente / Suivante ▶ —
  // permet de passer d'une partie analysée à une autre sans repasser par
  // l'accueil (cahier des charges, action « Erreurs de partie »). Depuis le
  // Rapport d'une ouverture : les voisines dans cette ouverture seulement.
  const adjacent = courseContext ?? (await getAdjacentGameIds(userId, id));
  const queenNote = await getQueenNote(userId, id);

  return (
    <EsportCanvas detail>
    <GameReviewScreen
      game={detail.game}
      timeline={detail.timeline}
      overview={detail.overview}
      deviation={deviation}
      queenNote={queenNote}
      initialPly={parseReviewPly(reviewPly, detail.timeline.length)}
      previousGameId={adjacent.previousGameId}
      nextGameId={adjacent.nextGameId}
      navigationQuery={courseContext ? `?course=${encodeURIComponent(course!)}` : ""}
    />
    </EsportCanvas>
  );
}

function parseReviewPly(value: string | undefined, maxPly: number): number | null {
  if (!value) return null;
  const ply = Number(value);
  return Number.isInteger(ply) && ply >= 0 && ply <= maxPly ? ply : null;
}

/**
 * Résout `?openingId=&ply=` vers le coup théorique attendu à cette
 * profondeur — `null` si les paramètres sont absents, invalides, ou pointent
 * vers une position que le catalogue ne couvre plus (ouverture modifiée
 * depuis) : `GameReviewScreen` retombe alors simplement sur son affichage
 * normal, sans bandeau de déviation.
 */
function resolveDeviation(openingId: string | undefined, plyParam: string | undefined): GameDeviation | null {
  if (!openingId || !plyParam) return null;
  const ply = Number(plyParam);
  if (!Number.isInteger(ply) || ply < 1) return null;

  const openingDetail = getOpeningDetail(openingId);
  const expected = openingDetail?.plies[ply - 1];
  if (!openingDetail || !expected) return null;

  return { ply, expectedSan: expected.san, expectedUci: expected.uci, openingName: openingDetail.opening.name };
}
