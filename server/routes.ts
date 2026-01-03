
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.students.list.path, async (req, res) => {
    try {
      const category = req.query.category as string | undefined;
      const isGivenStr = req.query.isGiven as string | undefined;
      const isGiven = isGivenStr === 'true' ? true : isGivenStr === 'false' ? false : undefined;
      
      const students = await storage.getStudents(category, isGiven);
      res.json(students);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.post(api.students.import.path, async (req, res) => {
    try {
      const input = api.students.import.input.parse(req.body);
      const result = await storage.importStudents(input);
      res.json(result);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Import failed" });
      }
    }
  });

  app.patch(api.students.toggleGiven.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = api.students.toggleGiven.input.parse(req.body);
      
      const updated = await storage.updateStudent(id, { isGiven: input.isGiven });
      if (!updated) {
        return res.status(404).json({ message: "Student not found" });
      }
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: "Update failed" });
    }
  });

  app.delete(api.students.delete.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteStudent(id);
      res.status(204).send();
    } catch (err) {
      res.status(404).json({ message: "Student not found" });
    }
  });

  return httpServer;
}
