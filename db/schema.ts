import { index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const buyerLeads = pgTable("buyer_leads", {
  id: uuid().defaultRandom().primaryKey(),
  name: text().notNull(),
  contact: text().notNull(),
  enquiry: text().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index("buyer_leads_created_at_idx").on(table.createdAt)]);

export const assistantLimits = pgTable("assistant_limits", {
  bucket: text().primaryKey(),
  count: integer().notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
}, (table) => [index("assistant_limits_expires_at_idx").on(table.expiresAt)]);
