/**
 * Quand redemander aux plateformes s'il y a du nouveau. Une partie se joue
 * ailleurs : on la cherche surtout quand le joueur revient sur l'appli.
 */
export const CHECK_EVERY_MS = { visible: 60_000, hidden: 5 * 60_000 } as const;
/** Au retour sur l'onglet, sauf si l'on vient tout juste de regarder. */
export const CHECK_ON_RETURN_MS = 15_000;

export function isCheckDue({ sinceLastMs, visible, justReturned }: { sinceLastMs: number; visible: boolean; justReturned: boolean }): boolean {
  if (visible && justReturned) return sinceLastMs >= CHECK_ON_RETURN_MS;
  return sinceLastMs >= (visible ? CHECK_EVERY_MS.visible : CHECK_EVERY_MS.hidden);
}

/** Au-delà (premier import d'un compte), les pages ne se rechargent qu'à la fin. */
export const MAX_SHOWN = 5;

/** Une partie vient-elle de quitter la file, assez courte pour recharger la liste à chaque fois ? */
export function isListOutdated(waitingBefore: number, waitingNow: number): boolean {
  return waitingNow < waitingBefore && waitingNow < MAX_SHOWN;
}
