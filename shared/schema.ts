import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const worlds = pgTable("worlds", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  name: text("name").notNull(),
  description: text("description"),
  configuration: jsonb("configuration").notNull(),
  frozen: boolean("frozen").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const generatedImages = pgTable("generated_images", {
  id: serial("id").primaryKey(),
  worldId: integer("world_id").references(() => worlds.id),
  objectId: text("object_id").notNull(),
  prompt: text("prompt").notNull(),
  imageUrl: text("image_url").notNull(),
  model: text("model").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const clusterConfigurations = pgTable("cluster_configurations", {
  id: serial("id").primaryKey(),
  worldId: integer("world_id").references(() => worlds.id),
  clusterId: text("cluster_id").notNull(),
  level: integer("level").notNull(),
  parameters: jsonb("parameters").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Schema validation
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertWorldSchema = createInsertSchema(worlds).pick({
  name: true,
  description: true,
  configuration: true,
  frozen: true,
});

export const insertGeneratedImageSchema = createInsertSchema(generatedImages).pick({
  objectId: true,
  prompt: true,
  imageUrl: true,
  model: true,
});

export const insertClusterConfigSchema = createInsertSchema(clusterConfigurations).pick({
  clusterId: true,
  level: true,
  parameters: true,
});

// Type exports
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertWorld = z.infer<typeof insertWorldSchema>;
export type World = typeof worlds.$inferSelect;

export type InsertGeneratedImage = z.infer<typeof insertGeneratedImageSchema>;
export type GeneratedImage = typeof generatedImages.$inferSelect;

export type InsertClusterConfig = z.infer<typeof insertClusterConfigSchema>;
export type ClusterConfig = typeof clusterConfigurations.$inferSelect;
