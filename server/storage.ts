import { type User, type InsertUser, type PlayerProfile, type InsertPlayerProfile, type DailyChallenge, type InsertDailyChallenge, users, playerProfiles, dailyChallenges } from "@shared/schema";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import pg from "pg";
import session from "express-session";
import connectPg from "connect-pg-simple";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db = drizzle(pool);

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<InsertUser>): Promise<User | undefined>;
  getProfile(id: string): Promise<PlayerProfile | undefined>;
  createProfile(profile: InsertPlayerProfile): Promise<PlayerProfile>;
  updateProfile(id: string, updates: Partial<InsertPlayerProfile>): Promise<PlayerProfile | undefined>;
  getDailyChallenge(date: string): Promise<DailyChallenge | undefined>;
  createDailyChallenge(challenge: InsertDailyChallenge): Promise<DailyChallenge>;
  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ pool, createTableIfMissing: true });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async updateUser(id: number, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [updated] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return updated;
  }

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
