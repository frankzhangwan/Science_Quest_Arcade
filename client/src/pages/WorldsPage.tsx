import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Lock, Waves, Flame, Snowflake, TreePine, Orbit,
  Gamepad2, Swords, ShoppingBag, CheckCircle, Trophy,
  ChevronDown, ChevronUp, Star,
  type LucideIcon
} from "lucide-react";
import { WORLDS, GAME_MODES, BOSS_BATTLES } from "@/lib/gameData";
import { useAuth } from "@/hooks/use-auth";
import { motion, AnimatePresence } from "framer-motion";
import type { WorldInfo } from "@shared/schema";

const WORLD_ICONS: Record<string, LucideIcon> = {
  Waves, Flame, Snowflake, TreePine, Orbit,
};

function getWorldIcon(iconName: string): LucideIcon {
  return WORLD_ICONS[iconName] || Star;
}

export default function WorldsPage() {
  const { user } = useAuth();
  const [expandedWorld, setExpandedWorld] = useState<string | null>(null);

  const userLevel = (user as any)?.level || 1;
  const userXp = (user as any)?.xp || 0;
  const bossesDefeated: Record<string, number> = (user as any)?.bossesDefeated || {};
  const totalBossesDefeated = Object.keys(bossesDefeated).length;
  const userBadges: string[] = (user as any)?.badges || [];
  const gameScores: Record<string, any> = (user as any)?.gameScores || {};

  function isWorldUnlocked(world: WorldInfo): boolean {
    return userLevel >= world.unlockLevel && userXp >= world.unlockXp && totalBossesDefeated >= world.unlockBosses;
  }

  function getWorldProgress(world: WorldInfo) {
    const gamesCompleted = world.gameIds.filter(gid => {
      const score = gameScores[gid];
      return score !== undefined && score !== null && score > 0;
    }).length;
    const bossDefeated = bossesDefeated[world.bossId] ? true : false;
    const badgesEarned = world.badgeIds.filter(b => userBadges.includes(b)).length;
    return { gamesCompleted, totalGames: world.gameIds.length, bossDefeated, badgesEarned, totalBadges: world.badgeIds.length };
  }

  function toggleWorld(worldId: string) {
    setExpandedWorld(prev => prev === worldId ? null : worldId);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-white mb-2" data-testid="worlds-title">Worlds</h1>
          <p className="text-gray-400 text-lg">Explore themed worlds, complete games, defeat bosses, and unlock rewards!</p>
        </div>

        <div className="space-y-6">
          {WORLDS.map((world, index) => {
            const unlocked = isWorldUnlocked(world);
            const progress = getWorldProgress(world);
            const isExpanded = expandedWorld === world.id;
            const IconComponent = getWorldIcon(world.icon);
            const worldGames = GAME_MODES.filter(g => world.gameIds.includes(g.id));
            const worldBoss = BOSS_BATTLES.find(b => b.id === world.bossId);

            return (
              <motion.div
                key={world.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card
                  className={`overflow-hidden border-2 transition-all duration-300 ${
                    unlocked
                      ? "border-white/10 hover:border-white/20 cursor-pointer"
                      : "border-gray-800 opacity-60"
                  }`}
                  data-testid={`world-card-${world.id}`}
                >
                  <div
                    className={`relative p-6 bg-gradient-to-r ${world.gradient}`}
                    onClick={() => unlocked && toggleWorld(world.id)}
                    data-testid={`world-header-${world.id}`}
                  >
                    {!unlocked && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
                        <div className="text-center">
                          <Lock className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                          <p className="text-gray-300 font-semibold text-sm">
                            Level {world.unlockLevel} · {world.unlockXp.toLocaleString()} XP · {world.unlockBosses} Bosses
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                        <IconComponent className="w-9 h-9 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h2 className="text-2xl font-bold text-white">{world.name}</h2>
                          <Badge variant="outline" className="border-white/30 text-white text-xs">
                            World {index + 1}
                          </Badge>
                        </div>
                        <p className="text-white/80 text-sm">{world.description}</p>
                      </div>
                      {unlocked && (
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <div className="flex items-center gap-2 text-white/80 text-sm">
                            <Gamepad2 className="w-4 h-4" />
                            <span>{progress.gamesCompleted}/{progress.totalGames}</span>
                            <Swords className="w-4 h-4 ml-2" />
                            <span>{progress.bossDefeated ? "1/1" : "0/1"}</span>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="w-5 h-5 text-white/60" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-white/60" />
                          )}
                        </div>
                      )}
                    </div>

                    {unlocked && (
                      <div className="mt-4">
                        <div className="w-full bg-black/30 rounded-full h-2">
                          <div
                            className="bg-white/80 h-2 rounded-full transition-all duration-500"
                            style={{
                              width: `${((progress.gamesCompleted + (progress.bossDefeated ? 1 : 0)) / (progress.totalGames + 1)) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <AnimatePresence>
                    {isExpanded && unlocked && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="p-6 bg-gray-900/80 space-y-6">
                          <div>
                            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                              <Gamepad2 className="w-5 h-5 text-blue-400" />
                              Games
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {worldGames.map(game => {
                                const played = gameScores[game.id] !== undefined && gameScores[game.id] !== null && gameScores[game.id] > 0;
                                return (
                                  <Link key={game.id} href={`/arcade?game=${game.id}`}>
                                    <Card
                                      className="p-4 bg-gray-800/60 border-gray-700 hover:border-blue-500/50 transition-all cursor-pointer"
                                      data-testid={`world-game-${game.id}`}
                                    >
                                      <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${game.gradient} flex items-center justify-center`}>
                                          <Gamepad2 className="w-5 h-5 text-white" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <p className="font-semibold text-white text-sm">{game.name}</p>
                                          <p className="text-gray-400 text-xs truncate">{game.description}</p>
                                        </div>
                                        {played && <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />}
                                      </div>
                                    </Card>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>

                          {worldBoss && (
                            <div>
                              <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                                <Swords className="w-5 h-5 text-red-400" />
                                Boss
                              </h3>
                              <Link href="/bosses">
                                <Card
                                  className="p-4 bg-gray-800/60 border-gray-700 hover:border-red-500/50 transition-all cursor-pointer"
                                  data-testid={`world-boss-${worldBoss.id}`}
                                >
                                  <div className="flex items-center gap-3">
                                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${worldBoss.gradient} flex items-center justify-center`}>
                                      <IconComponent className="w-6 h-6 text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="font-bold text-white">{worldBoss.name}</p>
                                      <p className="text-gray-400 text-xs">{worldBoss.description}</p>
                                    </div>
                                    {bossesDefeated[worldBoss.id] ? (
                                      <div className="flex items-center gap-1 text-green-400">
                                        <Trophy className="w-5 h-5" />
                                        <span className="text-sm font-semibold">x{bossesDefeated[worldBoss.id]}</span>
                                      </div>
                                    ) : (
                                      <Badge variant="outline" className="border-red-500/50 text-red-400 text-xs">Undefeated</Badge>
                                    )}
                                  </div>
                                </Card>
                              </Link>
                            </div>
                          )}

                          <div>
                            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                              <ShoppingBag className="w-5 h-5 text-yellow-400" />
                              Exclusive Items
                            </h3>
                            <Link href="/shop">
                              <Button
                                variant="outline"
                                className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10"
                                data-testid={`world-shop-${world.id}`}
                              >
                                <ShoppingBag className="w-4 h-4 mr-2" />
                                Browse {world.name} Items ({world.shopItemIds.length})
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
