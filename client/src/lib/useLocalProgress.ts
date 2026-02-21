import { useState, useEffect, useCallback } from "react";

interface LocalProgress {
  nickname: string;
  avatarId: string;
  xp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  lastPlayDate: string | null;
  badges: string[];
  unlockedGames: string[];
  gameScores: Record<string, number>;
  totalGamesPlayed: number;
  isMuted: boolean;
}

const DEFAULT_PROGRESS: LocalProgress = {
  nickname: "Player",
  avatarId: "astronaut",
  xp: 0,
  level: 1,
  currentStreak: 0,
  longestStreak: 0,
  lastPlayDate: null,
  badges: [],
  unlockedGames: [],
  gameScores: {},
  totalGamesPlayed: 0,
  isMuted: false,
};

const STORAGE_KEY = "science-quest-progress";

function loadProgress(): LocalProgress {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return { ...DEFAULT_PROGRESS, ...JSON.parse(stored) };
    }
  } catch {}
  return { ...DEFAULT_PROGRESS };
}

function saveProgress(progress: LocalProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {}
}

export function useLocalProgress() {
  const [progress, setProgress] = useState<LocalProgress>(loadProgress);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const addXP = useCallback((amount: number) => {
    setProgress((prev) => {
      const newXP = prev.xp + amount;
      let newLevel = prev.level;
      let xpCheck = 0;
      for (let l = 1; l <= 100; l++) {
        xpCheck += l * 100 + (l - 1) * 50;
        if (newXP < xpCheck) {
          newLevel = l;
          break;
        }
      }
      return { ...prev, xp: newXP, level: newLevel };
    });
  }, []);

  const earnBadge = useCallback((badgeId: string) => {
    setProgress((prev) => {
      if (prev.badges.includes(badgeId)) return prev;
      return { ...prev, badges: [...prev.badges, badgeId] };
    });
  }, []);

  const recordGamePlay = useCallback((gameId: string, score: number) => {
    setProgress((prev) => {
      const today = new Date().toISOString().split("T")[0];
      const lastDate = prev.lastPlayDate;
      let streak = prev.currentStreak;
      let longest = prev.longestStreak;

      if (lastDate !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yStr = yesterday.toISOString().split("T")[0];
        streak = lastDate === yStr ? streak + 1 : 1;
        longest = Math.max(longest, streak);
      }

      const existingScore = (prev.gameScores[gameId] as number) || 0;
      return {
        ...prev,
        gameScores: { ...prev.gameScores, [gameId]: Math.max(existingScore, score) },
        totalGamesPlayed: prev.totalGamesPlayed + 1,
        lastPlayDate: today,
        currentStreak: streak,
        longestStreak: longest,
      };
    });
  }, []);

  const setNickname = useCallback((name: string) => {
    setProgress((prev) => ({ ...prev, nickname: name }));
  }, []);

  const setAvatar = useCallback((avatarId: string) => {
    setProgress((prev) => ({ ...prev, avatarId }));
  }, []);

  const toggleMute = useCallback(() => {
    setProgress((prev) => ({ ...prev, isMuted: !prev.isMuted }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress({ ...DEFAULT_PROGRESS });
  }, []);

  return {
    progress,
    addXP,
    earnBadge,
    recordGamePlay,
    setNickname,
    setAvatar,
    toggleMute,
    resetProgress,
  };
}
