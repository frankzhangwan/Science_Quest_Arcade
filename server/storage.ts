import { type PlayerProfile, type InsertPlayerProfile, type DailyChallenge, type InsertDailyChallenge, playerProfiles, dailyChallenges } from "@shared/schema";
import { randomUUID } from "crypto";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db = drizzle(pool);

export interface IStorage {
  getProfile(id: string): Promise<PlayerProfile | undefined>;
  createProfile(profile: InsertPlayerProfile): Promise<PlayerProfile>;
  updateProfile(id: string, updates: Partial<InsertPlayerProfile>): Promise<PlayerProfile | undefined>;
  getDailyChallenge(date: string): Promise<DailyChallenge | undefined>;
  createDailyChallenge(challenge: InsertDailyChallenge): Promise<DailyChallenge>;
}

export class DatabaseStorage implements IStorage {
  async getProfile(id: string): Promise<PlayerProfile | undefined> {
    const [profile] = await db.select().from(playerProfiles).where(eq(playerProfiles.id, id));
    return profile;
  }

  async createProfile(profile: InsertPlayerProfile): Promise<PlayerProfile> {
    const [created] = await db.insert(playerProfiles).values(profile).returning();
    return created;
  }

  async updateProfile(id: string, updates: Partial<InsertPlayerProfile>): Promise<PlayerProfile | undefined> {
    const [updated] = await db.update(playerProfiles).set(updates).where(eq(playerProfiles.id, id)).returning();
    return updated;
  }

  async getDailyChallenge(date: string): Promise<DailyChallenge | undefined> {
    const [challenge] = await db.select().from(dailyChallenges).where(eq(dailyChallenges.date, date));
    return challenge;
  }

  async createDailyChallenge(challenge: InsertDailyChallenge): Promise<DailyChallenge> {
    const [created] = await db.insert(dailyChallenges).values(challenge).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
