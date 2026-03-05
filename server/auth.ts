import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User as SelectUser } from "@shared/schema";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export function setupAuth(app: Express) {
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      const user = await storage.getUserByUsername(username);
      if (!user || !(await comparePasswords(password, user.password))) {
        return done(null, false);
      } else {
        return done(null, user);
      }
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    const user = await storage.getUser(id);
    done(null, user);
  });

  app.post("/api/register", async (req, res, next) => {
    const existingUser = await storage.getUserByUsername(req.body.username);
    if (existingUser) {
      return res.status(400).send("Username already exists");
    }

    const user = await storage.createUser({
      ...req.body,
      password: await hashPassword(req.body.password),
    });

    req.login(user, (err) => {
      if (err) return next(err);
      const { password: _, ...safeUser } = user as any;
      res.status(201).json(safeUser);
    });
  });

  app.post("/api/login", passport.authenticate("local"), (req, res) => {
    const { password: _, ...safeUser } = req.user as any;
    res.status(200).json(safeUser);
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get("/api/user", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    let freshUser = await storage.getUser((req.user as any).id);
    if (!freshUser) return res.sendStatus(401);

    const bossesDefeated = freshUser.bossesDefeated as Record<string, number> || {};
    const defeatedBossIds = Object.keys(bossesDefeated).filter(b => (bossesDefeated[b] || 0) > 0);
    if (defeatedBossIds.length > 0) {
      try {
        const inventory = freshUser.inventory || [];
        const allShopItems = await storage.getShopItems();
        const rewardsBySource = new Map<string, typeof allShopItems>();
        for (const item of allShopItems) {
          if (item.rewardSource) {
            const list = rewardsBySource.get(item.rewardSource) || [];
            list.push(item);
            rewardsBySource.set(item.rewardSource, list);
          }
        }
        const missingItems: string[] = [];
        for (const bossId of defeatedBossIds) {
          const bossRewards = rewardsBySource.get(`boss:${bossId}`) || [];
          for (const ri of bossRewards) {
            if (!inventory.includes(ri.id) && !missingItems.includes(ri.id)) {
              missingItems.push(ri.id);
            }
          }
        }
        const REGULAR_BOSSES = ["chaos-storm", "dr-blackout", "mutation-master", "professor-meltdown", "gravity-king", "plague-lord", "tecton-the-shaker", "nebula-queen"];
        const WORLD_BOSSES = ["the-kraken", "magma-titan", "frost-wyrm", "jungle-hydra", "cosmic-entity", "crystal-golem", "thunder-king", "virus-prime", "rex-overlord", "quantum-phantom"];
        if (REGULAR_BOSSES.every(b => (bossesDefeated[b] || 0) > 0)) {
          for (const ri of rewardsBySource.get("boss:all-regular") || []) {
            if (!inventory.includes(ri.id) && !missingItems.includes(ri.id)) missingItems.push(ri.id);
          }
        }
        if (WORLD_BOSSES.every(b => (bossesDefeated[b] || 0) > 0)) {
          for (const ri of rewardsBySource.get("boss:all-world") || []) {
            if (!inventory.includes(ri.id) && !missingItems.includes(ri.id)) missingItems.push(ri.id);
          }
        }
        if (defeatedBossIds.some(b => (bossesDefeated[b] || 0) >= 3)) {
          for (const ri of rewardsBySource.get("boss:any-omega") || []) {
            if (!inventory.includes(ri.id) && !missingItems.includes(ri.id)) missingItems.push(ri.id);
          }
        }
        if (missingItems.length > 0) {
          await storage.updateUser(freshUser.id, { inventory: [...inventory, ...missingItems] });
          freshUser = await storage.getUser(freshUser.id) as typeof freshUser;
        }
      } catch (err) {
        console.error("Retroactive reward check failed:", err);
      }
    }

    const { password, ...safeUser } = freshUser as any;
    res.json(safeUser);
  });
}
