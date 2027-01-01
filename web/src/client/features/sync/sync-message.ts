import { displayOpponentName } from "@/client/features/play/bot-display";
import type { FreshDebrief } from "@/server/queries/debrief";

export interface SyncNotification {
  message: string;
  action?: { href: string; label: string };
}

/** Ce qu'annonce la fin d'une synchro : le moment à rejouer, s'il y en a un. Le coup joué n'est pas donné : il mettrait sur la voie. */
export function syncMessage(count: number, debrief: FreshDebrief | null): SyncNotification {
  const games = count > 1 ? `${count} nouvelles parties analysées` : "Nouvelle partie analysée";
  if (!debrief) return { message: `${games} : tes statistiques et tes révisions sont à jour.` };
  if (!debrief.moment) return { message: `${games} : aucune vraie faute à revoir, bien joué.` };
  const { gameId, opponentName, ply, before, after } = debrief.moment;
  return {
    message: `${games}. Un moment à rejouer contre ${displayOpponentName(opponentName)} : au coup ${Math.ceil(ply / 2)}, tes chances de gain sont passées de ${Math.round(before)}\u00a0% à ${Math.round(after)}\u00a0%.`,
    action: { href: `/debrief?partie=${encodeURIComponent(gameId)}`, label: "Le rejouer" },
  };
}
