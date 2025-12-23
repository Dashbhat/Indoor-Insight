import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get(api.readings.latest.path, async (req, res) => {
    const latest = await storage.getLatestReadings();
    res.json(latest);
  });

  app.post(api.readings.create.path, async (req, res) => {
    try {
      const input = api.readings.create.input.parse(req.body);
      const reading = await storage.createReading(input);
      res.status(201).json(reading);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
        return;
      }
      throw err;
    }
  });

  await seedDatabase();

  return httpServer;
}

// Seed function to populate data on startup if empty
import { db } from "./db";
import { readings } from "@shared/schema";
import { count } from "drizzle-orm";

export async function seedDatabase() {
  const [result] = await db.select({ count: count() }).from(readings);
  if (result.count === 0) {
    console.log("Seeding database...");
    
    // Indoor Reading (Lobby)
    await storage.createReading({
      locationName: "Lobby",
      isIndoor: true,
      temperature: 70,
      humidity: 43,
      pm25: 4,
      pm10: 5,
      co2: 552,
      tvoc: 121,
      aqi: 25,
      message: "Clean & Safe air",
    });

    // Outdoor Reading
    await storage.createReading({
      locationName: "Outdoor",
      isIndoor: false,
      temperature: 85,
      humidity: 60,
      aqi: 95,
      pm25: 35,
      pm10: 45,
      co2: 400,
      tvoc: 10,
      message: "Moderate Air Quality",
    });

     // Another Indoor (Cafeteria)
    await storage.createReading({
      locationName: "Cafeteria",
      isIndoor: true,
      temperature: 72,
      humidity: 45,
      pm25: 12,
      pm10: 15,
      co2: 700,
      tvoc: 200,
      aqi: 45,
      message: "Good Air Quality",
    });
  }
}
