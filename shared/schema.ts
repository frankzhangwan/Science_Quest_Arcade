import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  avatarId: text("avatar_id").notNull().default("astronaut"),
  xp: integer("xp").notNull().default(0),
  coins: integer("coins").notNull().default(0),
  level: integer("level").notNull().default(1),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastPlayDate: text("last_play_date"),
  badges: text("badges").array().notNull().default(sql`ARRAY[]::text[]`),
  gameScores: jsonb("game_scores").notNull().default(sql`'{}'::jsonb`),
  gamesWon: integer("games_won").notNull().default(0),
  totalGamesPlayed: integer("total_games_played").notNull().default(0),
  inventory: text("inventory").array().notNull().default(sql`ARRAY[]::text[]`),
  equippedTheme: text("equipped_theme").notNull().default("default"),
  isMuted: boolean("is_muted").notNull().default(false),
  dailyChallengesCompleted: integer("daily_challenges_completed").notNull().default(0),
  lastDailyChallengeDate: text("last_daily_challenge_date"),
  bossesDefeated: jsonb("bosses_defeated").notNull().default(sql`'{}'::jsonb`),
  yearLevel: integer("year_level").notNull().default(7),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const shopItems = pgTable("shop_items", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  price: integer("price").notNull(),
  icon: text("icon").notNull(),
  rarity: text("rarity").notNull().default("common"),
  requiredLevel: integer("required_level").notNull().default(1),
});

export const insertShopItemSchema = createInsertSchema(shopItems);
export type InsertShopItem = z.infer<typeof insertShopItemSchema>;
export type ShopItem = typeof shopItems.$inferSelect;

export const dailyChallenges = pgTable("daily_challenges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull().unique(),
  gameId: text("game_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  targetScore: integer("target_score").notNull(),
  xpReward: integer("xp_reward").notNull().default(50),
});

export const insertDailyChallengeSchema = createInsertSchema(dailyChallenges).omit({ id: true });
export type InsertDailyChallenge = z.infer<typeof insertDailyChallengeSchema>;
export type DailyChallenge = typeof dailyChallenges.$inferSelect;

export interface GameMode {
  id: string;
  name: string;
  description: string;
  scienceConcept: string;
  category: string;
  icon: string;
  color: string;
  gradient: string;
  howToPlay: string;
  scoring: string;
  levelProgression: string;
  reward: string;
  isSecret: boolean;
  requiredBadges?: number;
  gameType: string;
}

export interface BossMutation {
  name: string;
  title: string;
  description: string;
  icon: string;
  gradient: string;
  phases: number;
  difficulty: string;
  reward: string;
  badgeId: string;
}

export interface BossBattle {
  id: string;
  name: string;
  title: string;
  description: string;
  scienceConcepts: string[];
  requiredSkills: string[];
  phases: number;
  difficulty: string;
  icon: string;
  color: string;
  gradient: string;
  reward: string;
  badgeId: string;
  mutations: BossMutation[];
}

export interface LabExperiment {
  id: string;
  name: string;
  description: string;
  category: string;
  variables: { name: string; min: number; max: number; default: number; unit: string }[];
  learningOutcome: string;
  icon: string;
  color: string;
}

export interface BadgeInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  requirement: string;
}

export interface AvatarInfo {
  id: string;
  name: string;
  icon: string;
  requiredLevel: number;
}
