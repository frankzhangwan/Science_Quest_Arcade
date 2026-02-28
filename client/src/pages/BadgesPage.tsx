import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Award, CheckCircle, Lock, Star, Trophy, Swords, FlaskConical,
  Rocket, Dna, Zap, Atom, TreePine, Puzzle, Shield, Flame, Bird,
  CloudLightning, Bug, Orbit, Timer, Crown, Calendar, GraduationCap,
  Sparkles, Pickaxe, Globe, Clock, Microscope, Moon, Cpu, Gamepad2,
  ShoppingCart, RotateCcw, Coins, Mountain, Link, Settings
} from "lucide-react";
import { BADGES } from "@/lib/gameData";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";

const ICON_MAP: Record<string, any> = {
  Star, Rocket, Dna, Zap, Atom, TreePine, Puzzle, Shield, Flame, Bird,
  CloudLightning, Bug, Orbit, Timer, Crown, Calendar, GraduationCap,
  Trophy, Swords, FlaskConical, Sparkles, Pickaxe, Globe, Clock, Microscope,
  Moon, Cpu, Gamepad2, ShoppingCart, RotateCcw, Coins, Mountain, Link, Settings,
};

type FilterType = "all" | "earned" | "locked";

function getBadgeStyleCSS(style: string, badgeColor: string): React.CSSProperties {
  switch (style) {
    case "badge-glow":
      return { boxShadow: `0 0 12px 3px ${badgeColor}55, 0 0 4px 1px ${badgeColor}33` };
    case "badge-sparkle":
      return {
        boxShadow: `0 0 8px 2px ${badgeColor}44`,
        animation: "badge-shimmer 2s ease-in-out infinite",
      };
    case "badge-flame":
      return {
        backgroundImage: `linear-gradient(135deg, ${badgeColor}26, rgba(239,68,68,0.15), rgba(249,115,22,0.2))`,
        boxShadow: "0 0 8px 2px rgba(249,115,22,0.25)",
      };
    case "badge-neon":
      return {
        boxShadow: `0 0 6px 1px ${badgeColor}66, inset 0 0 6px 1px ${badgeColor}22`,
        border: `1.5px solid ${badgeColor}88`,
      };
    case "badge-rainbow":
      return {
        border: "2px solid transparent",
        backgroundClip: "padding-box",
        boxShadow: "0 0 0 2px rgba(239,68,68,0.4), 0 0 0 3px rgba(234,179,8,0.4), 0 0 0 4px rgba(34,197,94,0.3), 0 0 0 5px rgba(59,130,246,0.3)",
      };
    case "badge-crystal":
      return {
        backgroundImage: "linear-gradient(135deg, rgba(147,197,253,0.2), rgba(219,234,254,0.1), rgba(147,197,253,0.15))",
        boxShadow: "inset 0 1px 2px rgba(255,255,255,0.3), 0 0 6px rgba(147,197,253,0.3)",
        border: "1px solid rgba(147,197,253,0.3)",
      };
    case "badge-legendary":
      return {
        border: "2px solid rgba(234,179,8,0.6)",
        boxShadow: "0 0 10px 2px rgba(234,179,8,0.3)",
        animation: "badge-shimmer 3s ease-in-out infinite",
      };
    case "badge-hologram":
      return {
        backgroundImage: "linear-gradient(135deg, rgba(168,85,247,0.15), rgba(59,130,246,0.15), rgba(34,197,94,0.15), rgba(234,179,8,0.15))",
        boxShadow: "0 0 8px 2px rgba(168,85,247,0.2)",
        animation: "badge-shimmer 2.5s ease-in-out infinite",
      };
    case "reward-volcano-badge":
      return {
        border: "2px solid transparent",
        boxShadow: "0 0 0 2px rgba(239,68,68,0.5), 0 0 8px 2px rgba(249,115,22,0.4)",
        backgroundImage: "linear-gradient(180deg, rgba(239,68,68,0.15), rgba(249,115,22,0.2))",
      };
    default:
      return {};
  }
}

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "game", label: "Game Badges" },
  { id: "boss", label: "Boss Badges" },
  { id: "special", label: "Special" },
];

const SECRET_BADGES = new Set([
  "void-vanquisher", "abyss-walker",
  "paradox-solver", "loop-breaker",
  "element-king", "titan-tamer",
  "master-builder", "machine-breaker",
  "dark-warden", "singularity-stopper-2", "universe-saver",
  "nano-tamer", "goo-buster", "nano-destroyer",
  "quantum-crusher", "reality-anchor", "loop-master",
  "atomic-ace", "bio-brain", "physics-phenom",
  "rocket-engineer-badge",
]);

function getBadgeCategory(badgeId: string): string {
  const bossBadges = [
    "storm-slayer", "supercell-survivor", "hypercane-hero",
    "power-restorer", "overload-overcomer", "singularity-stopper",
    "gene-protector", "chimera-conqueror", "genome-guardian",
    "meltdown-master", "catalyst-crusher", "antimatter-ace",
    "gravity-guardian", "singularity-survivor", "dimension-defender",
    "plague-purger", "pandemic-preventer", "extinction-ender",
    "boss-slayer", "void-vanquisher", "abyss-walker",
    "paradox-solver", "loop-breaker", "element-king", "titan-tamer",
    "master-builder", "machine-breaker",
    "quake-stopper", "rift-closer", "world-saver",
    "star-savior", "nova-tamer", "cosmic-champion",
    "dark-warden", "singularity-stopper-2", "universe-saver",
    "nano-tamer", "goo-buster", "nano-destroyer",
    "quantum-crusher", "reality-anchor", "loop-master",
  ];
  const gameBadges = [
    "first-quest", "gravity-master", "gene-genius", "circuit-wizard",
    "mad-scientist", "time-lord", "element-champion", "eco-warrior",
    "escape-artist", "storm-chaser", "immune-hero", "eruption-expert",
    "world-builder", "space-pioneer", "quantum-explorer", "fossil-master",
    "atomic-ace", "bio-brain", "physics-phenom", "rocket-engineer-badge",
    "plate-master", "cell-surgeon-badge", "star-mapper-badge",
    "ph-master", "chain-champion",
  ];
  const competitiveBadges = ["tournament-champion", "clan-battle-champion"];
  if (bossBadges.includes(badgeId)) return "boss";
  if (gameBadges.includes(badgeId)) return "game";
  if (competitiveBadges.includes(badgeId)) return "special";
  return "special";
}

export default function BadgesPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<FilterType>("all");
  const [category, setCategory] = useState("all");

  const userBadges = (user as any)?.badges || [];
  const equippedBadgeStyle = (user as any)?.equippedCosmetics?.badge_style || "";
  const earnedCount = BADGES.filter(b => userBadges.includes(b.id)).length;

  const filteredBadges = BADGES.filter(badge => {
    const earned = userBadges.includes(badge.id);
    if (filter === "earned" && !earned) return false;
    if (filter === "locked" && earned) return false;
    if (category !== "all" && getBadgeCategory(badge.id) !== category) return false;
    return true;
  }).sort((a, b) => {
    const aSecret = SECRET_BADGES.has(a.id) ? 1 : 0;
    const bSecret = SECRET_BADGES.has(b.id) ? 1 : 0;
    return aSecret - bSecret;
  });

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-black flex items-center gap-3">
          <Award className="w-8 h-8 text-yellow-500" /> Badge Collection
        </h1>
        <p className="text-muted-foreground font-medium mt-1">
          Collect badges by playing games, defeating bosses, and completing experiments!
        </p>
        <div className="mt-3 flex items-center gap-3">
          <Badge variant="secondary" className="text-sm font-bold px-3 py-1.5 gap-1.5" data-testid="text-badge-progress">
            <Trophy className="w-4 h-4 text-yellow-500" /> {earnedCount} / {BADGES.length} Earned
          </Badge>
          <div className="w-48 h-3 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-yellow-500 to-amber-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(earnedCount / BADGES.length) * 100}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {(["all", "earned", "locked"] as FilterType[]).map(f => (
          <Button
            key={f}
            variant={filter === f ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(f)}
            className="font-semibold text-xs capitalize"
            data-testid={`button-filter-${f}`}
          >
            {f === "all" ? "All" : f === "earned" ? `Earned (${earnedCount})` : `Locked (${BADGES.length - earnedCount})`}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORIES.map(cat => (
          <Button
            key={cat.id}
            variant={category === cat.id ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setCategory(cat.id)}
            className="font-semibold text-xs"
            data-testid={`button-category-${cat.id}`}
          >
            {cat.label}
          </Button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBadges.map((badge, i) => {
          const earned = userBadges.includes(badge.id);
          const IconComp = ICON_MAP[badge.icon] || Star;
          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.03 }}
            >
              <Card
                className={`p-5 border-border ${earned ? "" : "opacity-50"}`}
                data-testid={`card-badge-${badge.id}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 relative"
                    style={{
                      backgroundColor: `${badge.color.replace(")", ", 0.15)").replace("hsl", "hsla")}`,
                      color: badge.color,
                      ...(earned && equippedBadgeStyle ? getBadgeStyleCSS(equippedBadgeStyle, badge.color) : {}),
                    }}
                  >
                    <IconComp className="w-7 h-7" />
                    {earned && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                        <CheckCircle className="w-3.5 h-3.5 text-white" />
                      </div>
                    )}
                    {!earned && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-muted flex items-center justify-center">
                        <Lock className="w-3 h-3 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm">{badge.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{badge.description}</p>
                    <p className="text-[10px] text-muted-foreground mt-1 font-medium">{badge.requirement}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {filteredBadges.length === 0 && (
        <Card className="p-12 text-center">
          <Award className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No badges match your filters</p>
        </Card>
      )}
    </div>
  );
}
