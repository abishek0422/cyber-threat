import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const scans = pgTable("scans", {
  id: serial("id").primaryKey(),
  url: text("url").notNull(),
  prediction: text("prediction").notNull(), // SAFE, MALICIOUS, SUSPICIOUS
  confidence: integer("confidence").notNull(), // 0-100
  explanation: text("explanation").notNull(),
  features: jsonb("features").notNull(), // { urlLength: number, hasIp: boolean, ... }
  createdAt: timestamp("created_at").defaultNow(),
});

export const feedback = pgTable("feedback", {
  id: serial("id").primaryKey(),
  scanId: integer("scan_id").notNull(), // Can't reference scans easily in lite mode without foreign keys setup, but we'll store the ID
  isCorrect: boolean("is_correct").notNull(),
  userLabel: text("user_label"), // If incorrect, what did user think?
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertScanSchema = createInsertSchema(scans).omit({ id: true, createdAt: true });
export const insertFeedbackSchema = createInsertSchema(feedback).omit({ id: true, createdAt: true });

export type Scan = typeof scans.$inferSelect;
export type InsertScan = z.infer<typeof insertScanSchema>;
export type Feedback = typeof feedback.$inferSelect;
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;

export type AnalyzeRequest = { url: string };
export type AnalyzeResponse = Scan;
