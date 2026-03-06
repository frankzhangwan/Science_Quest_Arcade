import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RefreshCw, Star, Award, Gamepad2, ShoppingBag, Sparkles, Lock, CheckCircle, AlertTriangle, Swords, Flame, Zap, Calendar, Coins } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { getRebirthRequirements, getRebirthMultiplier } from "@/lib/gameData";
import { useState } from "react";

function computeLevel(xp: number): number {
  let level = 1;
  let xpCheck = 0;
  for (let l = 1; l <= 100; l++) {
    xpCheck += l * 100 + (l - 1) * 50;
    if (xp < xpCheck) { level = l; break; }
  }
  return level;
}

export default function RebirthPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [confirming, setConfirming] = useState(false);

  const rebirthMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/rebirth");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({ title: "Rebirth Complete!", description: "You've been reborn with a permanent multiplier boost!" });
      setConfirming(false);
    },
    onError: (err: any) => {
      toast({ title: "Can't Rebirth", description: err.message || "Requirements not met", variant: "destructive" });
      setConfirming(false);
    },
  });

  if (!user) return null;
  const u = user as any;
  const rebirthLevel = u.rebirthLevel || 0;
  const currentMultiplier = getRebirthMultiplier(rebirthLevel);
  const currentLevel = computeLevel(u.xp || 0);

  const req = getRebirthRequirements(rebirthLevel);
  const nextMultiplier = getRebirthMultiplier(rebirthLevel + 1);

  const bossesDefeatedCount = Object.keys((u.bossesDefeated || {}) as Record<string, number>).length;

  const checks = [
    { label: "Level", current: currentLevel, required: req.level, icon: Star },
    { label: "Badges", current: (u.badges || []).length, required: req.badges, icon: Award },
    { label: "Games Played", current: u.totalGamesPlayed || 0, required: req.gamesPlayed, icon: Gamepad2 },
    { label: "Shop Items", current: (u.inventory || []).length, required: req.shopItems, icon: ShoppingBag },
    ...(req.bossesDefeated > 0 ? [{ label: "Bosses Defeated", current: bossesDefeatedCount, required: req.bossesDefeated, icon: Swords }] : []),
    ...(req.longestStreak > 0 ? [{ label: "Longest Streak", current: u.longestStreak || 0, required: req.longestStreak, icon: Flame }] : []),
    ...(req.xp > 0 ? [{ label: "Total XP", current: u.xp || 0, required: req.xp, icon: Zap }] : []),
    ...(req.dailyChallenges > 0 ? [{ label: "Daily Challenges", current: u.dailyChallengesCompleted || 0, required: req.dailyChallenges, icon: Calendar }] : []),
    ...(req.totalCoins > 0 ? [{ label: "Coins", current: u.coins || 0, required: req.totalCoins, icon: Coins }] : []),
  ];

  const allMet = checks.every(c => c.current >= c.required);
  const maxed = rebirthLevel >= 100;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80 p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500/20 to-orange-500/20 rounded-full px-4 py-1">
            <RefreshCw className="w-5 h-5 text-amber-400" />
            <span className="text-amber-300 font-bold text-sm">REBIRTH SYSTEM</span>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent" data-testid="text-rebirth-title">
            Rebirth
          </h1>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            Reset your progress to earn permanent reward multipliers. Badges are kept forever!
          </p>
        </div>

        <Card className="border-amber-500/30 bg-gradient-to-br from-amber-950/30 to-orange-950/20">
          <CardContent className="p-6 text-center space-y-3">
            <div className="text-5xl font-bold text-amber-400" data-testid="text-rebirth-level">
              {rebirthLevel}
            </div>
            <div className="text-sm text-muted-foreground">Rebirth Level</div>
            <div className="flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span className="text-yellow-300 font-semibold" data-testid="text-current-multiplier">
                {(currentMultiplier / 100).toFixed(2)}x Multiplier
              </span>
            </div>
            {!maxed && (
              <div className="text-xs text-muted-foreground">
                Next: <span className="text-green-400">{(nextMultiplier / 100).toFixed(2)}x</span> (+{((nextMultiplier - currentMultiplier) / 100).toFixed(2)}x)
              </div>
            )}
          </CardContent>
        </Card>

        {maxed ? (
          <Card className="border-green-500/30">
            <CardContent className="p-6 text-center">
              <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-2" />
              <p className="text-green-300 font-bold text-lg">Maximum Rebirth Reached!</p>
              <p className="text-muted-foreground text-sm">You've achieved the ultimate multiplier.</p>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="border-purple-500/20">
              <CardContent className="p-4 space-y-4">
                <h3 className="font-semibold text-sm text-purple-300">Requirements for Rebirth {rebirthLevel + 1}</h3>
                {checks.map((check) => {
                  const met = check.current >= check.required;
                  const pct = Math.min((check.current / check.required) * 100, 100);
                  return (
                    <div key={check.label} className="space-y-1" data-testid={`requirement-${check.label.toLowerCase().replace(/\s/g, '-')}`}>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <check.icon className={`w-4 h-4 ${met ? "text-green-400" : "text-muted-foreground"}`} />
                          <span className={met ? "text-green-300" : "text-foreground"}>{check.label}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className={met ? "text-green-400" : "text-foreground"}>{check.current}</span>
                          <span className="text-muted-foreground">/ {check.required}</span>
                          {met ? <CheckCircle className="w-3.5 h-3.5 text-green-400" /> : <Lock className="w-3.5 h-3.5 text-muted-foreground" />}
                        </div>
                      </div>
                      <Progress value={pct} className="h-2" />
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <Card className="border-red-500/20 bg-red-950/10">
              <CardContent className="p-4">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5 shrink-0" />
                  <div className="text-sm space-y-1">
                    <p className="text-red-300 font-semibold">Rebirth will reset:</p>
                    <ul className="text-muted-foreground list-disc list-inside space-y-0.5">
                      <li>Coins</li>
                      <li>Game scores and win counts</li>
                      <li>Tournament wins and rankings</li>
                      <li>Common and Uncommon shop items</li>
                      <li>Lab experiment progress</li>
                      <li>Boss battle progress</li>
                    </ul>
                    <p className="text-green-300 font-semibold mt-2">You will keep:</p>
                    <ul className="text-muted-foreground list-disc list-inside">
                      <li>XP, Level, and Gems</li>
                      <li>Rare, Epic, and Legendary shop items</li>
                      <li>All earned badges</li>
                      <li>Unlocked worlds</li>
                      <li>Rebirth level and multiplier</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {confirming ? (
              <div className="flex gap-3">
                <Button
                  className="flex-1 bg-red-600 hover:bg-red-700"
                  onClick={() => rebirthMutation.mutate()}
                  disabled={rebirthMutation.isPending || !allMet}
                  data-testid="button-confirm-rebirth"
                >
                  {rebirthMutation.isPending ? "Rebirthing..." : "Yes, Rebirth Now!"}
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => setConfirming(false)} data-testid="button-cancel-rebirth">
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold py-6 text-lg"
                disabled={!allMet}
                onClick={() => setConfirming(true)}
                data-testid="button-rebirth"
              >
                <RefreshCw className="w-5 h-5 mr-2" />
                {allMet ? `Rebirth to Level ${rebirthLevel + 1}` : "Requirements Not Met"}
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
