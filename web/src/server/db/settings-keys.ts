/** Clés connues de la table `settings` — JSON libre, contrat dans le domaine. */
export const SETTING_KEYS = {
  trainingPreferences: "training.preferences",
  /** Plan du jour figé par « Appliquer » — voir `core/training/daily-plan.ts`. */
  dailySession: "training.daily-session",
  /** Le défaut travaillé en ce moment — voir `server/queries/objective.ts`. */
  objective: "training.objective",
  /** Durée voulue de la séance, et quand elle a été choisie — voir `server/queries/day-session.ts`. */
  sessionLength: "training.session-length",
  /** Échanges au choix net, déjà vérifiés par le moteur — voir `server/queries/trade-bank.ts`. */
  tradeBank: "training.trade-bank",
} as const;
