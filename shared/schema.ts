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
  level: integer("level").notNull().default(1),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastPlayDate: text("last_play_date"),
  badges: text("badges").array().notNull().default(sql`ARRAY[]::text[]`),
  gameScores: jsonb("game_scores").notNull().default(sql`'{}'::jsonb`),
  totalGamesPlayed: integer("total_games_played").notNull().default(0),
  isMuted: boolean("is_muted").notNull().default(false),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const playerProfiles = pgTable("player_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nickname: text("nickname").notNull(),
  avatarId: text("avatar_id").notNull().default("astronaut"),
  xp: integer("xp").notNull().default(0),
  level: integer("level").notNull().default(1),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastPlayDate: text("last_play_date"),
  badges: text("badges").array().notNull().default(sql`ARRAY[]::text[]`),
  unlockedGames: text("unlocked_games").array().notNull().default(sql`ARRAY[]::text[]`),
  gameScores: jsonb("game_scores").notNull().default(sql`'{}'::jsonb`),
  totalGamesPlayed: integer("total_games_played").notNull().default(0),
});

export const insertPlayerProfileSchema = createInsertSchema(playerProfiles).omit({ id: true });
export type InsertPlayerProfile = z.infer<typeof insertPlayerProfileSchema>;
export type PlayerProfile = typeof playerProfiles.$inferSelect;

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
