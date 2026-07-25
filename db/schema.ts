import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";

export const LEAD_STATUSES = ["New", "Contacted", "Closed"] as const;

export const leads = pgTable("leads", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  budgetRange: text("budget_range").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("New"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Lead = typeof leads.$inferSelect;
