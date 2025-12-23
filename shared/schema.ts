import { pgTable, text, serial, integer, real, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const readings = pgTable("readings", {
  id: serial("id").primaryKey(),
  locationName: text("location_name").notNull(), // e.g. "Lobby", "Outdoor"
  isIndoor: boolean("is_indoor").default(true).notNull(),
  temperature: real("temperature"), // in Fahrenheit
  humidity: real("humidity"), // %
  pm25: real("pm25"),
  pm10: real("pm10"),
  co2: real("co2"),
  tvoc: real("tvoc"),
  aqi: integer("aqi"),
  message: text("message"), // e.g. "Clean & Safe air", "Enjoy the atmosphere!"
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertReadingSchema = createInsertSchema(readings).omit({ id: true, timestamp: true });

export type Reading = typeof readings.$inferSelect;
export type InsertReading = z.infer<typeof insertReadingSchema>;
