import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, Medal, Crown, Loader2, Gamepad2, Flame } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";

interface LeaderboardUser {
  id: number;
  username: string;
  xp: number;
  level: number;
  coins: number;
  gamesWon: number;
  totalGamesPlayed: number;
  currentStreak: number;
}

const PODIUM_COLORS = [
  "from-yellow-400 to-amber-500",
  "from-gray-300 to-gray-400",
  "from-amber-600 to-orange-700",
];

const PODIUM_ICONS = [Crown, Medal, Medal];

export default function LeaderboardPage() {
  const { user } = useAuth();
  const { data: leaders = [], isLoading } = useQuery<LeaderboardUser[]>({
    queryKey: ["/api/leaderboard"],
  });

  const myRank = user ? leaders.findIndex((l) => l.id === user.id) + 1 : 0;

  return (
    <div className="min-h-screen max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl md:text-4xl font-black flex items-center gap-3 mb-2">
        <Trophy className="w-8 h-8 text-yellow-500" /> Leaderboard
      </h1>
      <p className="text-muted-foreground font-medium mb-8">Top science champions!</p>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          {leaders.length >= 3 && (
            <div className="flex items-end justify-center gap-4 mb-8 px-4">
              {[1, 0, 2].map((podiumIdx) => {
                const leader = leaders[podiumIdx];
                if (!leader) return null;
                const Icon = PODIUM_ICONS[podiumIdx];
                return (
                  <motion.div
                    key={leader.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: podiumIdx * 0.15 }}
                    className="text-center flex-1 max-w-[160px]"
                  >
                    <div className={`w-16 h-16 rounded-full mx-auto mb-2 flex items-center justify-center bg-gradient-to-br ${PODIUM_COLORS[podiumIdx]} text-white font-black text-xl shadow-lg ${podiumIdx === 0 ? "w-20 h-20 text-2xl" : ""}`}>
                      {leader.username[0].toUpperCase()}
                    </div>
                    <p className="font-bold text-sm truncate">{leader.username}</p>
                    <div className="flex items-center justify-center gap-1 mt-1">
                      <Icon className={`w-4 h-4 ${podiumIdx === 0 ? "text-yellow-500" : podiumIdx === 1 ? "text-gray-400" : "text-amber-600"}`} />
                      <span className="text-xs font-bold">#{podiumIdx + 1}</span>
                    </div>
                    <Badge variant="secondary" className="text-[10px] font-bold mt-1">
                      <Star className="w-3 h-3 mr-0.5" /> {leader.xp.toLocaleString()} XP
                    </Badge>
                    <div className={`mt-2 rounded-t-lg bg-gradient-to-b ${PODIUM_COLORS[podiumIdx]} mx-auto`} style={{ height: podiumIdx === 0 ? 100 : podiumIdx === 1 ? 70 : 50, width: "80%" }} />
                  </motion.div>
                );
              })}
            </div>
          )}

          {myRank > 0 && (
            <Card className="p-4 mb-6 bg-gradient-to-r from-purple-500/10 to-blue-500/10 border-purple-500/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-black text-lg text-purple-500">#{myRank}</span>
                  <span className="font-bold">Your Rank</span>
                </div>
                <Badge variant="secondary" className="font-bold">
                  <Star className="w-3 h-3 mr-1" /> {(user as any)?.xp?.toLocaleString() || 0} XP
                </Badge>
              </div>
            </Card>
          )}

          <div className="space-y-2">
            {leaders.map((leader, i) => (
              <motion.div
                key={leader.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card className={`p-4 flex items-center gap-4 border-border ${leader.id === user?.id ? "ring-2 ring-purple-500/30" : ""}`}
                  data-testid={`leaderboard-row-${leader.id}`}
                >
                  <span className={`font-black text-lg w-8 text-center ${i < 3 ? "text-yellow-500" : "text-muted-foreground"}`}>
                    {i + 1}
                  </span>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {leader.username[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm truncate">{leader.username}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>Lv.{leader.level}</span>
                      <span>-</span>
                      <span className="flex items-center gap-0.5">
                        <Gamepad2 className="w-3 h-3" /> {leader.gamesWon}W/{leader.totalGamesPlayed}G
                      </span>
                      {leader.currentStreak > 0 && (
                        <span className="flex items-center gap-0.5">
                          <Flame className="w-3 h-3 text-orange-500" /> {leader.currentStreak}
                        </span>
                      )}
                    </div>
                  </div>
                  <Badge variant="secondary" className="font-bold text-xs">
                    <Star className="w-3 h-3 mr-0.5" /> {leader.xp.toLocaleString()}
                  </Badge>
                </Card>
              </motion.div>
            ))}
          </div>

          {leaders.length === 0 && (
            <div className="text-center py-16">
              <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground font-medium text-lg">No players yet!</p>
              <p className="text-sm text-muted-foreground">Play some games to get on the board!</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
