
import { api } from "@shared/routes";
import { 
  students, 
  type Student, 
  type InsertStudent,
  type ImportRequest,
  type ImportResult
} from "@shared/schema";
import { db } from "./db";
import { eq, and, inArray } from "drizzle-orm";

export interface IStorage {
  getStudents(category?: string, isGiven?: boolean): Promise<Student[]>;
  getStudent(id: number): Promise<Student | undefined>;
  createStudents(students: InsertStudent[]): Promise<Student[]>;
  updateStudent(id: number, updates: Partial<InsertStudent>): Promise<Student | undefined>;
  deleteStudent(id: number): Promise<void>;
  importStudents(request: ImportRequest): Promise<ImportResult>;
}

export class DatabaseStorage implements IStorage {
  async getStudents(category?: string, isGiven?: boolean): Promise<Student[]> {
    const conditions = [];
    if (category) conditions.push(eq(students.category, category));
    if (isGiven !== undefined) conditions.push(eq(students.isGiven, isGiven));
    
    if (conditions.length === 0) return await db.select().from(students);
    return await db.select().from(students).where(and(...conditions));
  }

  async getStudent(id: number): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.id, id));
    return student;
  }

  async createStudents(newStudents: InsertStudent[]): Promise<Student[]> {
    if (newStudents.length === 0) return [];
    return await db.insert(students).values(newStudents).returning();
  }

  async updateStudent(id: number, updates: Partial<InsertStudent>): Promise<Student | undefined> {
    const [updated] = await db.update(students)
      .set(updates)
      .where(eq(students.id, id))
      .returning();
    return updated;
  }

  async deleteStudent(id: number): Promise<void> {
    await db.delete(students).where(eq(students.id, id));
  }

  async importStudents(request: ImportRequest): Promise<ImportResult> {
    const added: InsertStudent[] = [];
    const errors: string[] = [];
    let duplicates = 0;

    // 1. Fetch existing "Given" students to check against
    // Optimization: In a real app with millions of rows, we'd query specifically.
    // For this size, fetching all "Given" or checking per row is fine. 
    // Let's check duplicates against ALL students to prevent re-importing the same person even if not given yet?
    // User said: "Prevent duplicates if a student already exists in a 'Given' list" 
    // AND "Ignore students already listed in 'Given' for that category"
    // Does that mean if they are in "To Print" it's ok to duplicate? Probably not. 
    // I'll treat (originalName, category) as unique.
    
    const existing = await db.select().from(students);
    const existingSet = new Set(existing.map(s => `${s.originalName}|${s.category}`));

    for (const row of request.rows) {
      try {
        // Logic: Flip Name
        const parts = row.fullName.trim().split(/\s+/);
        let formattedName = row.fullName;
        if (parts.length > 1) {
          const surname = parts[0];
          const rest = parts.slice(1).join(" ");
          formattedName = `${rest} ${surname}`;
        }

        // Logic: Grade & Primary/Secondary
        const gradeMatch = row.classStr.match(/\d+/);
        const grade = gradeMatch ? parseInt(gradeMatch[0]) : 0;
        const isPrimary = grade > 0 && grade <= 5;
        
        // Logic: Category
        let suffix = "";
        if (row.points >= 300) suffix = "300";
        else if (row.points >= 200) suffix = "200";
        else if (row.points >= 100) suffix = "100";
        else if (row.points >= 50) suffix = "50";
        
        if (!suffix) {
          errors.push(`Skipped ${row.fullName}: Insufficient points (${row.points})`);
          continue;
        }

        const prefix = isPrimary ? "P" : "S";
        const category = `${prefix}-${suffix}`;

        // Check Duplicate
        const key = `${row.fullName}|${category}`;
        if (existingSet.has(key)) {
          duplicates++;
          continue;
        }

        added.push({
          originalName: row.fullName,
          formattedName,
          classRaw: row.classStr,
          grade,
          points: row.points,
          isPrimary,
          category,
          isGiven: false
        });
        
        // Add to set to prevent duplicates within the same import batch
        existingSet.add(key);

      } catch (e) {
        errors.push(`Error processing ${row.fullName}: ${e}`);
      }
    }

    if (added.length > 0) {
      await db.insert(students).values(added);
    }

    return {
      added: added.length,
      duplicates,
      errors
    };
  }
}

export const storage = new DatabaseStorage();
