import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/daily-challenge", async (req, res) => {
    try {
      const today = new Date().toISOString().split("T")[0];
      let challenge = await storage.getDailyChallenge(today);

      if (!challenge) {
        const gameIds = [
          "gravity-dash", "dna-decoder", "circuit-crafter", "chemistry-mixer",
          "time-travel-scientist", "element-arena", "ecosystem-builder",
          "physics-puzzle-rooms", "weather-commander", "microbe-defender"
        ];
        const dayIndex = Math.floor(Date.now() / 86400000) % gameIds.length;
        const gameId = gameIds[dayIndex];
        const titles = {
          "gravity-dash": "Gravity Sprint Challenge",
          "dna-decoder": "DNA Speed Round",
          "circuit-crafter": "Circuit Rush",
          "chemistry-mixer": "Reaction Master",
          "time-travel-scientist": "Time Warp Quiz",
          "element-arena": "Element Showdown",
          "ecosystem-builder": "Ecosystem Sprint",
          "physics-puzzle-rooms": "Puzzle Blitz",
          "weather-commander": "Storm Creator",
          "microbe-defender": "Germ Buster",
        };

        challenge = await storage.createDailyChallenge({
          date: today,
          gameId,
          title: titles[gameId as keyof typeof titles] || "Daily Challenge",
          description: `Score 500+ points in ${gameId.replace(/-/g, " ")} to earn bonus XP!`,
          targetScore: 500,
          xpReward: 50,
        });
      }

      res.json(challenge);
    } catch (error) {
      res.status(500).json({ message: "Failed to get daily challenge" });
    }
  });

  return httpServer;
}
