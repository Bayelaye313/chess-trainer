import { index, integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { users } from "./auth";
import type { TrainingRecommendationType } from "@/core/training/recommendations";

/**
 * `opportunity` : une position de « Y a-t-il quelque chose ? » (`server/queries/opportunities.ts`).
 * `quick_decision` : une position de « Décide vite » (`server/queries/quick-decision.ts`).
 * `think_or_play` : une position de « Réfléchir ou jouer ? » (`server/queries/think-or-play.ts`).
 * `safe_move` : une position de « Ce coup est-il sûr ? » (`server/queries/safe-move.ts`).
 * `pattern` : un exercice de l'Académie, `<pattern>:<exercice>` (`server/queries/patterns.ts`).
 * `limit_damage` : une position de « Limite la casse » (`server/queries/limit-damage.ts`).
 * `trade` : une position de « Échanger ou garder ? » (`server/queries/trade-choice.ts`).
 * `endgame` : une finale gagnante reprise jusqu'au mat (`server/queries/winning-endgames.ts`).
 * `threat` : une position de « Que menace-t-il ? » (`server/queries/find-threat.ts`).
 * `idea` : une carte neuve qui vérifie une idée déjà retenue ; double l'événement `puzzle` de la même réponse (`server/queries/idea-test.ts`).
 * `sprint` : une fin de partie à tenir dix coups en trente secondes (`server/queries/sprint.ts`).
 * `debrief` : un moment d'une session récente, rejoué (`server/queries/debrief.ts`).
 */
export type TrainingEventKind = "puzzle" | "opening" | "trap" | "review" | "game" | "opportunity" | "quick_decision" | "think_or_play" | "safe_move" | "limit_damage" | "pattern" | "debrief" | "threat" | "idea" | "endgame" | "trade" | "sprint";

/** Faits d'entraînement transversaux, indépendants du parcours UI qui les a produits. */
export const trainingEvents = sqliteTable(
  "training_events",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    kind: text("kind").$type<TrainingEventKind>().notNull(),
    entityId: text("entity_id").notNull(),
    sourceGameId: text("source_game_id"),
    score: real("score"),
    seconds: real("seconds"),
    hintsUsed: integer("hints_used").notNull().default(0),
    occurredAt: integer("occurred_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("training_events_user_time_idx").on(table.userId, table.occurredAt),
    index("training_events_entity_idx").on(table.kind, table.entityId),
  ],
);

/** File locale materialisee : la raison est explicite et inspectable. */
export const trainingRecommendations = sqliteTable(
  "training_recommendations",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    entityType: text("entity_type").$type<TrainingRecommendationType>().notNull(),
    entityId: text("entity_id").notNull(),
    reasonCode: text("reason_code").notNull(),
    priority: real("priority").notNull(),
    dueAt: integer("due_at", { mode: "timestamp" }).notNull(),
    completedAt: integer("completed_at", { mode: "timestamp" }),
  },
  (table) => [
    index("training_recommendations_due_idx").on(table.userId, table.dueAt, table.completedAt),
    index("training_recommendations_entity_idx").on(table.userId, table.entityType, table.entityId),
  ],
);

export type TrainingEvent = typeof trainingEvents.$inferSelect;
export type NewTrainingEvent = typeof trainingEvents.$inferInsert;
export type TrainingRecommendation = typeof trainingRecommendations.$inferSelect;
export type NewTrainingRecommendation = typeof trainingRecommendations.$inferInsert;