
import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  originalName: text("original_name").notNull(), // "Surname Name" for duplicate checking
  formattedName: text("formatted_name").notNull(), // "Name Surname" for certificates
  classRaw: text("class_raw").notNull(), // "5 A"
  grade: integer("grade").notNull(), // Derived grade (5)
  points: integer("points").notNull(),
  isPrimary: boolean("is_primary").notNull(), // True if grade <= 5
  category: text("category").notNull(), // "P-50", "S-100", etc.
  isGiven: boolean("is_given").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertStudentSchema = createInsertSchema(students).omit({ 
  id: true, 
  createdAt: true 
});

export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;

// Types for the import process
export const importRowSchema = z.object({
  fullName: z.string(), // "Surname Name"
  classStr: z.string(), // "5 A"
  points: z.coerce.number(),
});

export type ImportRow = z.infer<typeof importRowSchema>;

export const importRequestSchema = z.object({
  rows: z.array(importRowSchema),
});

export type ImportRequest = z.infer<typeof importRequestSchema>;

export interface ImportResult {
  added: number;
  duplicates: number;
  errors: string[];
}
