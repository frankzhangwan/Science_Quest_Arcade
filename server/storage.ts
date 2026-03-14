import { type User, type InsertUser, type DailyChallenge, type InsertDailyChallenge, type ShopItem, type InsertShopItem, type CommunityPack, type InsertCommunityPack, type CommunityQuestion, type InsertCommunityQuestion, type CommunityReaction, type Feedback, type InsertFeedback, type Clan, type InsertClan, type Team, type InsertTeam, type NewsPost, type InsertNewsPost, type NewsComment, type InsertNewsComment, type NewsReaction, type ChatMessage, type InsertChatMessage, type Tournament, type InsertTournament, type TournamentEntry, type InsertTournamentEntry, type Trade, type InsertTrade, type ClanBattle, type InsertClanBattle, type GrandTournament, type InsertGrandTournament, type GrandTournamentEntry, type InsertGrandTournamentEntry, type DistrictBattle, type InsertDistrictBattle, type GrandTournamentQuestion, type InsertGrandTournamentQuestion, users, dailyChallenges, shopItems, communityPacks, communityQuestions, communityReactions, feedback, clans, teams, newsPosts, newsComments, newsReactions, chatMessages, tournaments, tournamentEntries, trades, clanBattles, grandTournaments, grandTournamentEntries, districtBattles, grandTournamentQuestions } from "@shared/schema";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq, desc, and, sql } from "drizzle-orm";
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
  getDailyChallenge(date: string): Promise<DailyChallenge | undefined>;
  createDailyChallenge(challenge: InsertDailyChallenge): Promise<DailyChallenge>;
  getShopItems(): Promise<ShopItem[]>;
  getLeaderboard(limit?: number): Promise<User[]>;
  getTournamentLeaderboard(limit?: number): Promise<User[]>;
  getCommunityPacks(): Promise<CommunityPack[]>;
  getCommunityPack(id: number): Promise<CommunityPack | undefined>;
  getPacksByCreator(creatorId: number): Promise<CommunityPack[]>;
  createCommunityPack(pack: InsertCommunityPack): Promise<CommunityPack>;
  deleteCommunityPack(id: number, creatorId: number): Promise<boolean>;
  getPackQuestions(packId: number): Promise<CommunityQuestion[]>;
  createPackQuestion(question: InsertCommunityQuestion): Promise<CommunityQuestion>;
  getReaction(userId: number, packId: number, type: string): Promise<CommunityReaction | undefined>;
  addReaction(userId: number, packId: number, type: string): Promise<void>;
  removeReaction(userId: number, packId: number, type: string): Promise<void>;
  incrementPackPlays(packId: number): Promise<void>;
  approvePack(packId: number): Promise<CommunityPack | undefined>;
  getApprovedPacks(): Promise<CommunityPack[]>;
  getAllPacks(): Promise<CommunityPack[]>;
  updatePackQuestions(packId: number, questions: InsertCommunityQuestion[]): Promise<void>;
  deleteCommunityPackAdmin(id: number): Promise<boolean>;
  createFeedback(fb: InsertFeedback): Promise<Feedback>;
  getAllFeedback(): Promise<Feedback[]>;
  markFeedbackRead(id: number): Promise<void>;
  deleteDailyChallenge(date: string): Promise<void>;
  getAllUsers(): Promise<User[]>;
  deleteUser(id: number): Promise<boolean>;
  getClan(id: number): Promise<Clan | undefined>;
  getClanByName(name: string): Promise<Clan | undefined>;
  getAllClans(): Promise<Clan[]>;
  createClan(clan: InsertClan): Promise<Clan>;
  updateClan(id: number, updates: Partial<InsertClan>): Promise<Clan | undefined>;
  deleteClan(id: number): Promise<boolean>;
  getClanMembers(clanId: number): Promise<User[]>;
  getNewsPosts(): Promise<NewsPost[]>;
  getNewsPost(id: number): Promise<NewsPost | undefined>;
  createNewsPost(post: InsertNewsPost): Promise<NewsPost>;
  updateNewsPost(id: number, updates: Partial<InsertNewsPost>): Promise<NewsPost | undefined>;
  deleteNewsPost(id: number): Promise<boolean>;
  getNewsComments(postId: number): Promise<NewsComment[]>;
  getNewsComment(id: number): Promise<NewsComment | undefined>;
  createNewsComment(comment: InsertNewsComment): Promise<NewsComment>;
  deleteNewsComment(id: number): Promise<boolean>;
  getNewsReactions(postId: number): Promise<NewsReaction[]>;
  toggleNewsReaction(postId: number, userId: number, emoji: string): Promise<boolean>;
  getRecentCommentCount(userId: number, sinceMs: number): Promise<number>;
  getTeam(id: number): Promise<Team | undefined>;
  getTeamByInviteCode(code: string): Promise<Team | undefined>;
  getAllTeams(): Promise<Team[]>;
  createTeam(team: InsertTeam): Promise<Team>;
  updateTeam(id: number, updates: Partial<InsertTeam>): Promise<Team | undefined>;
  deleteTeam(id: number): Promise<boolean>;
  getTeamMembers(teamId: number): Promise<User[]>;
  getChatMessages(channelType: string, channelId: number, limit?: number): Promise<ChatMessage[]>;
  createChatMessage(msg: InsertChatMessage): Promise<ChatMessage>;
  getTournaments(): Promise<Tournament[]>;
  getTournament(id: number): Promise<Tournament | undefined>;
  createTournament(t: InsertTournament): Promise<Tournament>;
  updateTournament(id: number, updates: Partial<InsertTournament>): Promise<Tournament | undefined>;
  deleteTournament(id: number): Promise<boolean>;
  getTournamentEntries(tournamentId: number): Promise<TournamentEntry[]>;
  getTournamentEntry(tournamentId: number, teamId: number): Promise<TournamentEntry | undefined>;
  createTournamentEntry(entry: InsertTournamentEntry): Promise<TournamentEntry>;
  updateTournamentEntry(id: number, updates: Partial<InsertTournamentEntry>): Promise<TournamentEntry | undefined>;
  getTrades(): Promise<Trade[]>;
  getTrade(id: number): Promise<Trade | undefined>;
  createTrade(trade: InsertTrade): Promise<Trade>;
  updateTrade(id: number, updates: Partial<InsertTrade>): Promise<Trade | undefined>;
  deleteTrade(id: number): Promise<boolean>;
  getTournamentEntryByUser(tournamentId: number, userId: number): Promise<TournamentEntry | undefined>;
  deleteTournamentEntriesByUser(userId: number): Promise<void>;
  getClanBattles(): Promise<ClanBattle[]>;
  getClanBattle(id: number): Promise<ClanBattle | undefined>;
  createClanBattle(battle: InsertClanBattle): Promise<ClanBattle>;
  updateClanBattle(id: number, updates: Partial<InsertClanBattle>): Promise<ClanBattle | undefined>;
  getClanBattlesByClan(clanId: number): Promise<ClanBattle[]>;
  getGrandTournaments(month: string): Promise<GrandTournament[]>;
  getGrandTournament(id: number): Promise<GrandTournament | undefined>;
  getGrandTournamentByKey(month: string, district: string, eventType: string): Promise<GrandTournament | undefined>;
  createGrandTournament(t: InsertGrandTournament): Promise<GrandTournament>;
  updateGrandTournament(id: number, updates: Partial<InsertGrandTournament>): Promise<GrandTournament | undefined>;
  getGrandTournamentEntries(tournamentId: number): Promise<GrandTournamentEntry[]>;
  getGrandTournamentEntry(id: number): Promise<GrandTournamentEntry | undefined>;
  getGrandTournamentEntryByUser(tournamentId: number, userId: number): Promise<GrandTournamentEntry | undefined>;
  createGrandTournamentEntry(entry: InsertGrandTournamentEntry): Promise<GrandTournamentEntry>;
  updateGrandTournamentEntry(id: number, updates: Partial<InsertGrandTournamentEntry>): Promise<GrandTournamentEntry | undefined>;
  getDistrictBattles(month: string): Promise<DistrictBattle[]>;
  getDistrictBattle(id: number): Promise<DistrictBattle | undefined>;
  getDistrictBattleByKey(month: string, eventId: string, district1: string, district2?: string): Promise<DistrictBattle | undefined>;
  createDistrictBattle(battle: InsertDistrictBattle): Promise<DistrictBattle>;
  updateDistrictBattle(id: number, updates: Partial<InsertDistrictBattle>): Promise<DistrictBattle | undefined>;
  getGrandTournamentQuestions(activeOnly?: boolean): Promise<GrandTournamentQuestion[]>;
  createGrandTournamentQuestion(q: InsertGrandTournamentQuestion): Promise<GrandTournamentQuestion>;
  updateGrandTournamentQuestion(id: number, updates: Partial<InsertGrandTournamentQuestion>): Promise<GrandTournamentQuestion | undefined>;
  deleteGrandTournamentQuestion(id: number): Promise<boolean>;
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

  async getDailyChallenge(date: string): Promise<DailyChallenge | undefined> {
    const [challenge] = await db.select().from(dailyChallenges).where(eq(dailyChallenges.date, date));
    return challenge;
  }

  async createDailyChallenge(challenge: InsertDailyChallenge): Promise<DailyChallenge> {
    const [created] = await db.insert(dailyChallenges).values(challenge).returning();
    return created;
  }

  async getShopItems(): Promise<ShopItem[]> {
    return db.select().from(shopItems);
  }

  async getLeaderboard(limit = 50): Promise<User[]> {
    return db.select().from(users).where(eq(users.isAdmin, false)).orderBy(desc(users.xp)).limit(limit);
  }

  async getTournamentLeaderboard(limit = 100): Promise<User[]> {
    return db.select().from(users).where(eq(users.isAdmin, false)).orderBy(desc(users.tournamentXp)).limit(limit);
  }

  async getCommunityPacks(): Promise<CommunityPack[]> {
    return db.select().from(communityPacks).where(eq(communityPacks.approved, true)).orderBy(desc(communityPacks.plays));
  }

  async getCommunityPack(id: number): Promise<CommunityPack | undefined> {
    const [pack] = await db.select().from(communityPacks).where(eq(communityPacks.id, id));
    return pack;
  }

  async getPacksByCreator(creatorId: number): Promise<CommunityPack[]> {
    return db.select().from(communityPacks).where(eq(communityPacks.creatorId, creatorId)).orderBy(desc(communityPacks.createdAt));
  }

  async createCommunityPack(pack: InsertCommunityPack): Promise<CommunityPack> {
    const [created] = await db.insert(communityPacks).values(pack).returning();
    return created;
  }

  async deleteCommunityPack(id: number, creatorId: number): Promise<boolean> {
    const [pack] = await db.select().from(communityPacks).where(and(eq(communityPacks.id, id), eq(communityPacks.creatorId, creatorId)));
    if (!pack) return false;
    await db.delete(communityQuestions).where(eq(communityQuestions.packId, id));
    await db.delete(communityReactions).where(eq(communityReactions.packId, id));
    await db.delete(communityPacks).where(eq(communityPacks.id, id));
    return true;
  }

  async getPackQuestions(packId: number): Promise<CommunityQuestion[]> {
    return db.select().from(communityQuestions).where(eq(communityQuestions.packId, packId));
  }

  async createPackQuestion(question: InsertCommunityQuestion): Promise<CommunityQuestion> {
    const [created] = await db.insert(communityQuestions).values(question).returning();
    return created;
  }

  async getReaction(userId: number, packId: number, type: string): Promise<CommunityReaction | undefined> {
    const [reaction] = await db.select().from(communityReactions).where(
      and(eq(communityReactions.userId, userId), eq(communityReactions.packId, packId), eq(communityReactions.type, type))
    );
    return reaction;
  }

  async addReaction(userId: number, packId: number, type: string): Promise<void> {
    await db.insert(communityReactions).values({ userId, packId, type });
    if (type === "like") {
      await db.update(communityPacks).set({ likes: sql`${communityPacks.likes} + 1` }).where(eq(communityPacks.id, packId));
    } else if (type === "boost") {
      await db.update(communityPacks).set({ boosts: sql`${communityPacks.boosts} + 1` }).where(eq(communityPacks.id, packId));
    }
  }

  async removeReaction(userId: number, packId: number, type: string): Promise<void> {
    await db.delete(communityReactions).where(
      and(eq(communityReactions.userId, userId), eq(communityReactions.packId, packId), eq(communityReactions.type, type))
    );
    if (type === "like") {
      await db.update(communityPacks).set({ likes: sql`GREATEST(${communityPacks.likes} - 1, 0)` }).where(eq(communityPacks.id, packId));
    } else if (type === "boost") {
      await db.update(communityPacks).set({ boosts: sql`GREATEST(${communityPacks.boosts} - 1, 0)` }).where(eq(communityPacks.id, packId));
    }
  }

  async incrementPackPlays(packId: number): Promise<void> {
    await db.update(communityPacks).set({ plays: sql`${communityPacks.plays} + 1` }).where(eq(communityPacks.id, packId));
  }

  async approvePack(packId: number): Promise<CommunityPack | undefined> {
    const [updated] = await db.update(communityPacks).set({ approved: true }).where(eq(communityPacks.id, packId)).returning();
    return updated;
  }

  async getApprovedPacks(): Promise<CommunityPack[]> {
    return db.select().from(communityPacks).where(eq(communityPacks.approved, true)).orderBy(desc(communityPacks.plays));
  }

  async getAllPacks(): Promise<CommunityPack[]> {
    return db.select().from(communityPacks).orderBy(desc(communityPacks.createdAt));
  }

  async updatePackQuestions(packId: number, questions: { packId: number; question: string; options: string[]; correctIndex: number; explanation: string | null }[]): Promise<void> {
    await db.delete(communityQuestions).where(eq(communityQuestions.packId, packId));
    for (const q of questions) {
      await db.insert(communityQuestions).values(q);
    }
  }

  async deleteCommunityPackAdmin(id: number): Promise<boolean> {
    const [pack] = await db.select().from(communityPacks).where(eq(communityPacks.id, id));
    if (!pack) return false;
    await db.delete(communityQuestions).where(eq(communityQuestions.packId, id));
    await db.delete(communityReactions).where(eq(communityReactions.packId, id));
    await db.delete(communityPacks).where(eq(communityPacks.id, id));
    return true;
  }

  async createFeedback(fb: InsertFeedback): Promise<Feedback> {
    const [created] = await db.insert(feedback).values(fb).returning();
    return created;
  }

  async getAllFeedback(): Promise<Feedback[]> {
    return db.select().from(feedback).orderBy(desc(feedback.createdAt));
  }

  async markFeedbackRead(id: number): Promise<void> {
    await db.update(feedback).set({ read: true }).where(eq(feedback.id, id));
  }

  async deleteDailyChallenge(date: string): Promise<void> {
    await db.delete(dailyChallenges).where(eq(dailyChallenges.date, date));
  }

  async getAllUsers(): Promise<User[]> {
    return db.select().from(users).orderBy(desc(users.xp));
  }

  async deleteUser(id: number): Promise<boolean> {
    const userPacks = await db.select({ id: communityPacks.id }).from(communityPacks).where(eq(communityPacks.creatorId, id));
    for (const pack of userPacks) {
      await db.delete(communityQuestions).where(eq(communityQuestions.packId, pack.id));
      await db.delete(communityReactions).where(eq(communityReactions.packId, pack.id));
    }
    await db.delete(communityPacks).where(eq(communityPacks.creatorId, id));
    await db.delete(communityReactions).where(eq(communityReactions.userId, id));
    await db.delete(feedback).where(eq(feedback.userId, id));
    const result = await db.delete(users).where(eq(users.id, id));
    return (result as any).rowCount > 0;
  }

  async getClan(id: number): Promise<Clan | undefined> {
    const [clan] = await db.select().from(clans).where(eq(clans.id, id));
    return clan;
  }

  async getClanByName(name: string): Promise<Clan | undefined> {
    const [clan] = await db.select().from(clans).where(eq(clans.name, name));
    return clan;
  }

  async getAllClans(): Promise<Clan[]> {
    return db.select().from(clans).orderBy(desc(clans.totalXP));
  }

  async createClan(clan: InsertClan): Promise<Clan> {
    const [created] = await db.insert(clans).values(clan).returning();
    return created;
  }

  async updateClan(id: number, updates: Partial<InsertClan>): Promise<Clan | undefined> {
    const [updated] = await db.update(clans).set(updates).where(eq(clans.id, id)).returning();
    return updated;
  }

  async deleteClan(id: number): Promise<boolean> {
    await db.update(users).set({ clanId: null } as any).where(eq(users.clanId, id));
    const result = await db.delete(clans).where(eq(clans.id, id));
    return (result as any).rowCount > 0;
  }

  async getClanMembers(clanId: number): Promise<User[]> {
    return db.select().from(users).where(eq(users.clanId, clanId)).orderBy(desc(users.xp));
  }

  async getNewsPosts(): Promise<NewsPost[]> {
    return db.select().from(newsPosts).orderBy(desc(newsPosts.pinned), desc(newsPosts.createdAt));
  }

  async getNewsPost(id: number): Promise<NewsPost | undefined> {
    const [post] = await db.select().from(newsPosts).where(eq(newsPosts.id, id));
    return post;
  }

  async createNewsPost(post: InsertNewsPost): Promise<NewsPost> {
    const [created] = await db.insert(newsPosts).values(post).returning();
    return created;
  }

  async updateNewsPost(id: number, updates: Partial<InsertNewsPost>): Promise<NewsPost | undefined> {
    const [updated] = await db.update(newsPosts).set(updates).where(eq(newsPosts.id, id)).returning();
    return updated;
  }

  async deleteNewsPost(id: number): Promise<boolean> {
    await db.delete(newsComments).where(eq(newsComments.postId, id));
    await db.delete(newsReactions).where(eq(newsReactions.postId, id));
    const result = await db.delete(newsPosts).where(eq(newsPosts.id, id));
    return (result as any).rowCount > 0;
  }

  async getNewsComment(id: number): Promise<NewsComment | undefined> {
    const [comment] = await db.select().from(newsComments).where(eq(newsComments.id, id));
    return comment;
  }

  async getNewsComments(postId: number): Promise<NewsComment[]> {
    return db.select().from(newsComments).where(eq(newsComments.postId, postId)).orderBy(desc(newsComments.createdAt));
  }

  async createNewsComment(comment: InsertNewsComment): Promise<NewsComment> {
    const [created] = await db.insert(newsComments).values(comment).returning();
    return created;
  }

  async deleteNewsComment(id: number): Promise<boolean> {
    const result = await db.delete(newsComments).where(eq(newsComments.id, id));
    return (result as any).rowCount > 0;
  }

  async getNewsReactions(postId: number): Promise<NewsReaction[]> {
    return db.select().from(newsReactions).where(eq(newsReactions.postId, postId));
  }

  async toggleNewsReaction(postId: number, userId: number, emoji: string): Promise<boolean> {
    const [existing] = await db.select().from(newsReactions)
      .where(and(eq(newsReactions.postId, postId), eq(newsReactions.userId, userId), eq(newsReactions.emoji, emoji)));
    if (existing) {
      await db.delete(newsReactions).where(eq(newsReactions.id, existing.id));
      return false;
    } else {
      await db.insert(newsReactions).values({ postId, userId, emoji });
      return true;
    }
  }

  async getRecentCommentCount(userId: number, sinceMs: number): Promise<number> {
    const sinceDate = new Date(Date.now() - sinceMs).toISOString();
    const result = await db.select({ count: sql<number>`count(*)` }).from(newsComments)
      .where(and(eq(newsComments.userId, userId), sql`${newsComments.createdAt} > ${sinceDate}`));
    return Number(result[0]?.count || 0);
  }

  async getTeam(id: number): Promise<Team | undefined> {
    const [team] = await db.select().from(teams).where(eq(teams.id, id));
    return team;
  }

  async getTeamByInviteCode(code: string): Promise<Team | undefined> {
    const [team] = await db.select().from(teams).where(eq(teams.inviteCode, code));
    return team;
  }

  async getAllTeams(): Promise<Team[]> {
    return db.select().from(teams).orderBy(desc(teams.totalXP));
  }

  async createTeam(team: InsertTeam): Promise<Team> {
    const [created] = await db.insert(teams).values(team).returning();
    return created;
  }

  async updateTeam(id: number, updates: Partial<InsertTeam>): Promise<Team | undefined> {
    const [updated] = await db.update(teams).set(updates).where(eq(teams.id, id)).returning();
    return updated;
  }

  async deleteTeam(id: number): Promise<boolean> {
    await db.update(users).set({ teamId: null } as any).where(eq(users.teamId, id));
    const result = await db.delete(teams).where(eq(teams.id, id));
    return (result as any).rowCount > 0;
  }

  async getTeamMembers(teamId: number): Promise<User[]> {
    return db.select().from(users).where(eq(users.teamId, teamId)).orderBy(desc(users.xp));
  }

  async getChatMessages(channelType: string, channelId: number, limit: number = 50): Promise<ChatMessage[]> {
    return db.select().from(chatMessages)
      .where(and(eq(chatMessages.channelType, channelType), eq(chatMessages.channelId, channelId)))
      .orderBy(desc(chatMessages.id))
      .limit(limit);
  }

  async createChatMessage(msg: InsertChatMessage): Promise<ChatMessage> {
    const [created] = await db.insert(chatMessages).values(msg).returning();
    return created;
  }

  async getTournaments(): Promise<Tournament[]> {
    return db.select().from(tournaments).orderBy(desc(tournaments.id));
  }

  async getTournament(id: number): Promise<Tournament | undefined> {
    const [t] = await db.select().from(tournaments).where(eq(tournaments.id, id));
    return t;
  }

  async createTournament(t: InsertTournament): Promise<Tournament> {
    const [created] = await db.insert(tournaments).values(t).returning();
    return created;
  }

  async updateTournament(id: number, updates: Partial<InsertTournament>): Promise<Tournament | undefined> {
    const [updated] = await db.update(tournaments).set(updates).where(eq(tournaments.id, id)).returning();
    return updated;
  }

  async deleteTournament(id: number): Promise<boolean> {
    await db.delete(tournamentEntries).where(eq(tournamentEntries.tournamentId, id));
    const result = await db.delete(tournaments).where(eq(tournaments.id, id));
    return (result as any).rowCount > 0;
  }

  async getTournamentEntries(tournamentId: number): Promise<TournamentEntry[]> {
    return db.select().from(tournamentEntries).where(eq(tournamentEntries.tournamentId, tournamentId)).orderBy(desc(tournamentEntries.score));
  }

  async getTournamentEntry(tournamentId: number, teamId: number): Promise<TournamentEntry | undefined> {
    const [entry] = await db.select().from(tournamentEntries).where(and(eq(tournamentEntries.tournamentId, tournamentId), eq(tournamentEntries.teamId, teamId)));
    return entry;
  }

  async createTournamentEntry(entry: InsertTournamentEntry): Promise<TournamentEntry> {
    const [created] = await db.insert(tournamentEntries).values(entry).returning();
    return created;
  }

  async updateTournamentEntry(id: number, updates: Partial<InsertTournamentEntry>): Promise<TournamentEntry | undefined> {
    const [updated] = await db.update(tournamentEntries).set(updates).where(eq(tournamentEntries.id, id)).returning();
    return updated;
  }

  async getTrades(): Promise<Trade[]> {
    return db.select().from(trades).orderBy(desc(trades.id));
  }

  async getTrade(id: number): Promise<Trade | undefined> {
    const [trade] = await db.select().from(trades).where(eq(trades.id, id));
    return trade;
  }

  async createTrade(trade: InsertTrade): Promise<Trade> {
    const [created] = await db.insert(trades).values(trade).returning();
    return created;
  }

  async updateTrade(id: number, updates: Partial<InsertTrade>): Promise<Trade | undefined> {
    const [updated] = await db.update(trades).set(updates).where(eq(trades.id, id)).returning();
    return updated;
  }

  async deleteTrade(id: number): Promise<boolean> {
    const result = await db.delete(trades).where(eq(trades.id, id));
    return true;
  }

  async getTournamentEntryByUser(tournamentId: number, userId: number): Promise<TournamentEntry | undefined> {
    const [entry] = await db.select().from(tournamentEntries).where(and(eq(tournamentEntries.tournamentId, tournamentId), eq(tournamentEntries.userId, userId)));
    return entry;
  }

  async deleteTournamentEntriesByUser(userId: number): Promise<void> {
    await db.delete(tournamentEntries).where(eq(tournamentEntries.userId, userId));
  }

  async getClanBattles(): Promise<ClanBattle[]> {
    return db.select().from(clanBattles).orderBy(desc(clanBattles.id));
  }

  async getClanBattle(id: number): Promise<ClanBattle | undefined> {
    const [battle] = await db.select().from(clanBattles).where(eq(clanBattles.id, id));
    return battle;
  }

  async createClanBattle(battle: InsertClanBattle): Promise<ClanBattle> {
    const [created] = await db.insert(clanBattles).values(battle).returning();
    return created;
  }

  async updateClanBattle(id: number, updates: Partial<InsertClanBattle>): Promise<ClanBattle | undefined> {
    const [updated] = await db.update(clanBattles).set(updates).where(eq(clanBattles.id, id)).returning();
    return updated;
  }

  async getClanBattlesByClan(clanId: number): Promise<ClanBattle[]> {
    const all = await db.select().from(clanBattles).orderBy(desc(clanBattles.id));
    return all.filter(b => b.challengerClanId === clanId || b.defenderClanId === clanId);
  }

  async getGrandTournaments(month: string): Promise<GrandTournament[]> {
    return db.select().from(grandTournaments).where(eq(grandTournaments.month, month)).orderBy(desc(grandTournaments.id));
  }

  async getGrandTournament(id: number): Promise<GrandTournament | undefined> {
    const [t] = await db.select().from(grandTournaments).where(eq(grandTournaments.id, id));
    return t;
  }

  async getGrandTournamentByKey(month: string, district: string, eventType: string): Promise<GrandTournament | undefined> {
    const [t] = await db.select().from(grandTournaments).where(
      and(eq(grandTournaments.month, month), eq(grandTournaments.district, district), eq(grandTournaments.eventType, eventType))
    );
    return t;
  }

  async createGrandTournament(t: InsertGrandTournament): Promise<GrandTournament> {
    const [created] = await db.insert(grandTournaments).values(t).returning();
    return created;
  }

  async updateGrandTournament(id: number, updates: Partial<InsertGrandTournament>): Promise<GrandTournament | undefined> {
    const [updated] = await db.update(grandTournaments).set(updates).where(eq(grandTournaments.id, id)).returning();
    return updated;
  }

  async getGrandTournamentEntries(tournamentId: number): Promise<GrandTournamentEntry[]> {
    return db.select().from(grandTournamentEntries).where(eq(grandTournamentEntries.tournamentId, tournamentId)).orderBy(desc(grandTournamentEntries.points));
  }

  async getGrandTournamentEntry(id: number): Promise<GrandTournamentEntry | undefined> {
    const [entry] = await db.select().from(grandTournamentEntries).where(eq(grandTournamentEntries.id, id));
    return entry;
  }

  async getGrandTournamentEntryByUser(tournamentId: number, userId: number): Promise<GrandTournamentEntry | undefined> {
    const [entry] = await db.select().from(grandTournamentEntries).where(
      and(eq(grandTournamentEntries.tournamentId, tournamentId), eq(grandTournamentEntries.userId, userId))
    );
    return entry;
  }

  async createGrandTournamentEntry(entry: InsertGrandTournamentEntry): Promise<GrandTournamentEntry> {
    const [created] = await db.insert(grandTournamentEntries).values(entry).returning();
    return created;
  }

  async updateGrandTournamentEntry(id: number, updates: Partial<InsertGrandTournamentEntry>): Promise<GrandTournamentEntry | undefined> {
    const [updated] = await db.update(grandTournamentEntries).set(updates).where(eq(grandTournamentEntries.id, id)).returning();
    return updated;
  }

  async getDistrictBattles(month: string): Promise<DistrictBattle[]> {
    return db.select().from(districtBattles).where(eq(districtBattles.month, month));
  }

  async getDistrictBattle(id: number): Promise<DistrictBattle | undefined> {
    const [battle] = await db.select().from(districtBattles).where(eq(districtBattles.id, id));
    return battle;
  }

  async getDistrictBattleByKey(month: string, eventId: string, district1: string, district2?: string): Promise<DistrictBattle | undefined> {
    if (district2) {
      const [battle] = await db.select().from(districtBattles).where(
        and(eq(districtBattles.month, month), eq(districtBattles.eventId, eventId), eq(districtBattles.district1, district1), eq(districtBattles.district2, district2))
      );
      return battle;
    }
    const [battle] = await db.select().from(districtBattles).where(
      and(eq(districtBattles.month, month), eq(districtBattles.eventId, eventId), eq(districtBattles.district1, district1))
    );
    return battle;
  }

  async createDistrictBattle(battle: InsertDistrictBattle): Promise<DistrictBattle> {
    const [created] = await db.insert(districtBattles).values(battle).returning();
    return created;
  }

  async updateDistrictBattle(id: number, updates: Partial<InsertDistrictBattle>): Promise<DistrictBattle | undefined> {
    const [updated] = await db.update(districtBattles).set(updates).where(eq(districtBattles.id, id)).returning();
    return updated;
  }

  async getGrandTournamentQuestions(activeOnly?: boolean): Promise<GrandTournamentQuestion[]> {
    if (activeOnly) {
      return db.select().from(grandTournamentQuestions).where(eq(grandTournamentQuestions.active, true)).orderBy(desc(grandTournamentQuestions.id));
    }
    return db.select().from(grandTournamentQuestions).orderBy(desc(grandTournamentQuestions.id));
  }

  async createGrandTournamentQuestion(q: InsertGrandTournamentQuestion): Promise<GrandTournamentQuestion> {
    const [created] = await db.insert(grandTournamentQuestions).values(q).returning();
    return created;
  }

  async updateGrandTournamentQuestion(id: number, updates: Partial<InsertGrandTournamentQuestion>): Promise<GrandTournamentQuestion | undefined> {
    const [updated] = await db.update(grandTournamentQuestions).set(updates).where(eq(grandTournamentQuestions.id, id)).returning();
    return updated;
  }

  async deleteGrandTournamentQuestion(id: number): Promise<boolean> {
    const result = await db.delete(grandTournamentQuestions).where(eq(grandTournamentQuestions.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
