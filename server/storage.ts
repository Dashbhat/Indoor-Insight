import { db } from "./db";
import { readings, type InsertReading, type Reading } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getLatestReadings(): Promise<Reading[]>;
  createReading(reading: InsertReading): Promise<Reading>;
}

export class DatabaseStorage implements IStorage {
  async getLatestReadings(): Promise<Reading[]> {
    // For a real app we might use distinct on locationName, 
    // but for this MVP we'll just fetch all and let the frontend filter/group or just return the seeded set
    // A better query would be to get the latest reading per location.
    // For simplicity, let's just return the last 10 readings.
    return await db.select().from(readings).orderBy(desc(readings.timestamp)).limit(20);
  }

  async createReading(reading: InsertReading): Promise<Reading> {
    const [newReading] = await db.insert(readings).values(reading).returning();
    return newReading;
  }
}

export const storage = new DatabaseStorage();
