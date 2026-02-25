import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  FlaskConical, ArrowLeft, Lightbulb, Beaker, RotateCcw, Sparkles,
  Timer, Sprout, Palette, Layers, AudioWaveform, Mountain, CheckCircle,
  Compass, Diamond, Zap, Lock, Atom, Snowflake, Orbit, Rocket, CloudRain
} from "lucide-react";
import { LAB_EXPERIMENTS } from "@/lib/gameData";
import type { LabExperiment } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

const ICON_MAP: Record<string, any> = {
  Timer, Sprout, Palette, Layers, AudioWaveform, Mountain, Compass, Diamond, Zap,
  Atom, Snowflake, Sparkles, Orbit, Rocket, CloudRain,
};

interface LabPageProps {
  onAddXP: (amount: number) => void;
  onEarnBadge: (badgeId: string) => void;
}

function ExperimentSimulator({ experiment, onComplete }: { experiment: LabExperiment; onComplete: () => void }) {
  const [values, setValues] = useState(
    experiment.variables.map((v) => v.default)
  );
  const [showResult, setShowResult] = useState(false);

  const getVisualization = () => {
    if (experiment.id === "color-mixing") {
      const r = values[0];
      const g = values[1];
      const b = values[2];
      return (
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-40 h-40 rounded-full border-4 border-border"
            style={{ backgroundColor: `rgb(${r}, ${g}, ${b})` }}
          />
          <p className="text-sm font-bold font-mono">
            rgb({r}, {g}, {b})
          </p>
        </div>
      );
    }

    if (experiment.id === "pendulum-lab") {
      const length = values[0];
      const angle = values[2];
      const period = (2 * Math.PI * Math.sqrt(length / 100 / 9.81)).toFixed(2);
      return (
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-40 h-48">
            <div className="absolute top-0 left-1/2 w-0.5 h-2 bg-foreground -translate-x-1/2" />
            <motion.div
              className="absolute top-2 left-1/2 origin-top"
              style={{ height: `${Math.min(length * 0.8, 150)}px` }}
              animate={{ rotate: [-angle * 0.5, angle * 0.5, -angle * 0.5] }}
              transition={{ duration: parseFloat(period), repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="w-0.5 h-full bg-foreground/60 mx-auto" />
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 -translate-x-[11px]" />
            </motion.div>
          </div>
          <p className="text-sm font-bold">Period: {period}s</p>
        </div>
      );
    }

    if (experiment.id === "plant-growth") {
      const sun = values[0];
      const water = values[1];
      const nutrients = values[2];
      const growth = Math.min(100, (sun + water + nutrients) / 3);
      const health = 100 - Math.abs(sun - 50) - Math.abs(water - 50) * 0.5;
      return (
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-32">
            <motion.div
              animate={{ height: `${Math.max(20, growth * 1.2)}px` }}
              className="w-3 bg-gradient-to-t from-green-700 to-green-500 rounded-t mx-auto"
            />
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className={`rounded-full mx-auto -mt-4 ${health > 60 ? "bg-green-400" : health > 30 ? "bg-yellow-400" : "bg-red-400"}`}
              style={{ width: `${Math.max(32, growth * 0.8)}px`, height: `${Math.max(32, growth * 0.8)}px` }}
            />
            <div className="w-20 h-6 bg-gradient-to-t from-amber-800 to-amber-600 rounded-t mx-auto mt-1" />
          </div>
          <p className="text-sm font-bold">Health: {Math.max(0, Math.round(health))}%</p>
        </div>
      );
    }

    if (experiment.id === "density-tower") {
      const layers = [
        { name: "Honey", density: values[0], color: "bg-amber-600" },
        { name: "Water", density: values[1], color: "bg-blue-400" },
        { name: "Oil", density: values[2], color: "bg-yellow-300" },
      ].sort((a, b) => b.density - a.density);

      return (
        <div className="flex flex-col items-center gap-4">
          <div className="w-24 border-2 border-border rounded-b-md overflow-visible">
            {layers.map((layer, i) => (
              <motion.div
                key={layer.name}
                layout
                className={`h-14 ${layer.color} flex items-center justify-center text-xs font-bold text-gray-900`}
              >
                {layer.name} ({layer.density.toFixed(1)})
              </motion.div>
            ))}
          </div>
        </div>
      );
    }

    if (experiment.id === "sound-waves") {
      const freq = values[0];
      const amp = values[1];
      return (
        <div className="flex flex-col items-center gap-4">
          <svg width="200" height="100" className="overflow-visible">
            <motion.path
              d={`M 0 50 ${Array.from({ length: 40 }, (_, i) => {
                const x = i * 5;
                const y = 50 + Math.sin(i * freq / 200) * amp * 0.4;
                return `L ${x} ${y}`;
              }).join(" ")}`}
              fill="none"
              stroke="hsl(280, 70%, 55%)"
              strokeWidth="2"
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          </svg>
          <p className="text-sm font-bold">{freq} Hz - {freq < 300 ? "Low pitch" : freq < 800 ? "Medium pitch" : "High pitch"}</p>
        </div>
      );
    }

    if (experiment.id === "volcano-sim") {
      const pressure = values[0];
      const gas = values[1];
      const viscosity = values[2];
      const explosiveness = (pressure + gas + viscosity) / 3;
      return (
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-0 h-0 border-l-[50px] border-r-[50px] border-b-[80px] border-l-transparent border-r-transparent border-b-amber-800 mx-auto" />
            {explosiveness > 50 && (
              <motion.div
                animate={{ y: [-5, -20, -5], opacity: [1, 0.5, 1], scale: [1, 1.3, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="absolute -top-6 left-1/2 -translate-x-1/2"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-t from-red-600 to-orange-400" />
              </motion.div>
            )}
            {explosiveness > 30 && (
              <>
                {[...Array(Math.floor(explosiveness / 20))].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-2 h-2 rounded-full bg-orange-400"
                    style={{ top: -10, left: `${40 + i * 8}px` }}
                    animate={{ y: [0, -30 - i * 10], x: [(i - 2) * 10, (i - 2) * 20], opacity: [1, 0] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </>
            )}
          </div>
          <p className="text-sm font-bold">
            Eruption type: {explosiveness > 70 ? "Explosive!" : explosiveness > 40 ? "Moderate" : "Gentle flow"}
          </p>
        </div>
      );
    }

    if (experiment.id === "magnetic-fields") {
      const strength = values[0];
      const distance = values[1];
      const filings = values[2];
      const fieldIntensity = (strength / distance) * 2;
      const ringCount = Math.min(8, Math.max(3, Math.floor(strength / 15)));
      return (
        <div className="flex flex-col items-center gap-4">
          <svg width="200" height="200" className="overflow-visible">
            {Array.from({ length: ringCount }, (_, i) => {
              const r = 15 + i * (80 / ringCount);
              const opacity = Math.max(0.15, 1 - i * 0.12);
              return (
                <motion.ellipse
                  key={i}
                  cx="100"
                  cy="100"
                  rx={r}
                  ry={r * 0.6}
                  fill="none"
                  stroke="hsl(0, 80%, 55%)"
                  strokeWidth={Math.max(1, 3 - i * 0.3)}
                  opacity={opacity}
                  animate={{ rx: [r, r + 3, r], ry: [r * 0.6, r * 0.65, r * 0.6] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.15 }}
                />
              );
            })}
            <circle cx="100" cy="100" r="8" fill="hsl(0, 80%, 55%)" />
            {Array.from({ length: Math.min(20, Math.floor(filings / 25)) }, (_, i) => {
              const angle = (i / Math.min(20, Math.floor(filings / 25))) * Math.PI * 2;
              const dist = 20 + Math.random() * 60;
              return (
                <circle
                  key={`f-${i}`}
                  cx={100 + Math.cos(angle) * dist}
                  cy={100 + Math.sin(angle) * dist * 0.6}
                  r="1.5"
                  fill="hsl(0, 0%, 50%)"
                />
              );
            })}
          </svg>
          <p className="text-sm font-bold">Field intensity: {fieldIntensity.toFixed(1)} T/cm</p>
        </div>
      );
    }

    if (experiment.id === "crystal-growth") {
      const temp = values[0];
      const concentration = values[1];
      const time = values[2];
      const crystalSize = Math.min(80, (concentration * time) / 30);
      const perfection = Math.max(0, 100 - temp * 0.8);
      return (
        <div className="flex flex-col items-center gap-4">
          <svg width="200" height="200" className="overflow-visible">
            <defs>
              <linearGradient id="crystalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="hsl(280, 80%, 70%)" />
                <stop offset="100%" stopColor="hsl(280, 80%, 40%)" />
              </linearGradient>
            </defs>
            <motion.polygon
              points={`100,${100 - crystalSize} ${100 + crystalSize * 0.6},${100 - crystalSize * 0.3} ${100 + crystalSize * 0.4},${100 + crystalSize * 0.5} 100,${100 + crystalSize * 0.7} ${100 - crystalSize * 0.4},${100 + crystalSize * 0.5} ${100 - crystalSize * 0.6},${100 - crystalSize * 0.3}`}
              fill="url(#crystalGrad)"
              stroke="hsl(280, 80%, 65%)"
              strokeWidth="1.5"
              opacity={0.9}
              animate={{ scale: [0.98, 1.02, 0.98] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            {perfection > 50 && (
              <motion.line
                x1="100" y1={100 - crystalSize * 0.5}
                x2="100" y2={100 + crystalSize * 0.5}
                stroke="hsl(280, 80%, 80%)"
                strokeWidth="0.5"
                opacity={0.5}
                animate={{ opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            )}
          </svg>
          <p className="text-sm font-bold">Crystal quality: {Math.round(perfection)}% - Size: {crystalSize.toFixed(0)}mm</p>
        </div>
      );
    }

    if (experiment.id === "electric-circuits") {
      const voltage = values[0];
      const resistance = values[1];
      const current = (voltage / resistance) * 1000;
      const brightness = Math.min(100, current * 2);
      return (
        <div className="flex flex-col items-center gap-4">
          <svg width="200" height="160" className="overflow-visible">
            <rect x="10" y="50" width="20" height="60" fill="none" stroke="hsl(45, 90%, 50%)" strokeWidth="2" rx="2" />
            <text x="20" y="45" textAnchor="middle" fontSize="10" fill="currentColor">+</text>
            <text x="20" y="120" textAnchor="middle" fontSize="10" fill="currentColor">-</text>
            <line x1="20" y1="50" x2="20" y2="30" stroke="hsl(45, 90%, 50%)" strokeWidth="2" />
            <line x1="20" y1="30" x2="180" y2="30" stroke="hsl(45, 90%, 50%)" strokeWidth="2" />
            <line x1="180" y1="30" x2="180" y2="60" stroke="hsl(45, 90%, 50%)" strokeWidth="2" />
            <rect x="165" y="60" width="30" height="15" fill="none" stroke="hsl(0, 70%, 50%)" strokeWidth="2" rx="2" />
            <text x="180" y="90" textAnchor="middle" fontSize="8" fill="currentColor">{resistance}Ω</text>
            <line x1="180" y1="75" x2="180" y2="100" stroke="hsl(45, 90%, 50%)" strokeWidth="2" />
            <motion.circle
              cx="180" cy="115" r="12"
              fill={`hsl(45, 90%, ${Math.min(80, 20 + brightness * 0.6)}%)`}
              stroke="hsl(45, 90%, 50%)" strokeWidth="1.5"
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
            <line x1="180" y1="127" x2="180" y2="140" stroke="hsl(45, 90%, 50%)" strokeWidth="2" />
            <line x1="180" y1="140" x2="20" y2="140" stroke="hsl(45, 90%, 50%)" strokeWidth="2" />
            <line x1="20" y1="140" x2="20" y2="110" stroke="hsl(45, 90%, 50%)" strokeWidth="2" />
            {current > 0 && (
              <motion.circle
                r="3" fill="hsl(200, 90%, 60%)"
                animate={{
                  cx: [20, 20, 180, 180, 180, 180, 20, 20],
                  cy: [50, 30, 30, 60, 127, 140, 140, 110],
                }}
                transition={{ duration: Math.max(0.5, 3 - current * 0.02), repeat: Infinity, ease: "linear" }}
              />
            )}
          </svg>
          <p className="text-sm font-bold">Current: {current.toFixed(1)} mA | {voltage}V</p>
        </div>
      );
    }

    return null;
  };

  return (
    <div>
      <Button
        variant="ghost"
        onClick={onComplete}
        className="gap-2 mb-4 font-semibold"
        data-testid="button-back-lab"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Lab
      </Button>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6 border-border">
          <h2 className="text-2xl font-black mb-2">{experiment.name}</h2>
          <p className="text-sm text-muted-foreground font-medium mb-6">{experiment.description}</p>

          <div className="space-y-6">
            {experiment.variables.map((variable, i) => (
              <div key={variable.name}>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label className="text-sm font-bold">{variable.name}</label>
                  <Badge variant="secondary" className="font-mono text-xs font-bold">
                    {values[i]} {variable.unit}
                  </Badge>
                </div>
                <Slider
                  value={[values[i]]}
                  min={variable.min}
                  max={variable.max}
                  step={variable.max > 10 ? 1 : 0.1}
                  onValueChange={([val]) => {
                    const newVals = [...values];
                    newVals[i] = val;
                    setValues(newVals);
                  }}
                  data-testid={`slider-${variable.name.toLowerCase().replace(/\s/g, "-")}`}
                />
                <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                  <span>{variable.min} {variable.unit}</span>
                  <span>{variable.max} {variable.unit}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3 mt-6">
            <Button
              variant="outline"
              onClick={() => setValues(experiment.variables.map((v) => v.default))}
              className="gap-2 font-bold"
              data-testid="button-reset-experiment"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </Button>
            <Button
              onClick={() => setShowResult(true)}
              className="gap-2 font-bold flex-1"
              data-testid="button-discover"
            >
              <Sparkles className="w-4 h-4" /> What Did I Learn?
            </Button>
          </div>
        </Card>

        <Card className="p-6 border-border flex flex-col items-center justify-center min-h-[300px]">
          <Badge variant="secondary" className="mb-4 text-xs font-bold">
            <Beaker className="w-3.5 h-3.5 mr-1" /> Live Preview
          </Badge>
          {getVisualization()}
        </Card>
      </div>

      <AnimatePresence>
        {showResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            <Card className="p-6 mt-6 border-border bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-500/20">
              <div className="flex items-start gap-3">
                <Lightbulb className="w-6 h-6 text-yellow-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold mb-1">What You Learned!</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {experiment.learningOutcome}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function LabPage({ onAddXP, onEarnBadge }: LabPageProps) {
  const [selectedExperiment, setSelectedExperiment] = useState<LabExperiment | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const completedExperiments = ((user?.gameScores as Record<string, any>)?._experiments || []) as string[];

  const regularExperiments = LAB_EXPERIMENTS.filter(e => !e.isSecret);

  const rebirthLevel = user?.rebirthLevel || 0;

  const userXp = user?.xp || 0;
  const userBadges = user?.badges || [];
  const bossesDefeatedCount = Object.keys(user?.bossesDefeated || {}).filter(k => ((user?.bossesDefeated as any)?.[k] || 0) > 0).length;

  const isSecretLocked = (exp: LabExperiment) => {
    if (!exp.isSecret) return false;
    if (exp.requiredRebirth && rebirthLevel < exp.requiredRebirth) return true;
    if (exp.requiredXp && userXp < exp.requiredXp) return true;
    if (exp.requiredBadges && userBadges.length < exp.requiredBadges) return true;
    if (exp.requiredBosses && bossesDefeatedCount < exp.requiredBosses) return true;
    if (exp.requiredGames && (user?.totalGamesPlayed || 0) < exp.requiredGames) return true;
    if (exp.id === "magnetic-fields") return completedExperiments.length < 6;
    return false;
  };

  const handleExperimentComplete = async (experimentId: string) => {
    try {
      const res = await apiRequest("POST", "/api/experiment/complete", { experimentId });
      const data = await res.json();
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      let desc = `You earned ${data.rewards.xp} XP and ${data.rewards.coins} coins!`;
      if (data.rewards.badgesEarned && data.rewards.badgesEarned.length > 0) {
        desc += ` New badge earned: ${data.rewards.badgesEarned.join(", ")}!`;
      }
      toast({ title: "Experiment Complete!", description: desc });
      apiRequest("POST", "/api/daily-challenge/complete", { challengeType: "lab-experiment" }).catch(() => {});
    } catch {
      onAddXP(25);
    }
    setSelectedExperiment(null);
  };

  if (selectedExperiment) {
    return (
      <div className="min-h-screen max-w-5xl mx-auto px-4 py-8">
        <ExperimentSimulator
          experiment={selectedExperiment}
          onComplete={() => handleExperimentComplete(selectedExperiment.id)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-black flex items-center gap-3">
          <FlaskConical className="w-8 h-8 text-blue-500" /> Science Lab
        </h1>
        <p className="text-muted-foreground font-medium mt-1">
          Run interactive experiments! Adjust variables and watch science happen in real time.
        </p>
        <div className="mt-2 flex items-center gap-2 flex-wrap">
          <Badge variant="secondary" className="text-xs font-bold" data-testid="text-experiments-progress">
            <CheckCircle className="w-3 h-3 mr-1" /> {completedExperiments.length}/{LAB_EXPERIMENTS.length} completed
          </Badge>
          {completedExperiments.filter(id => regularExperiments.some(e => e.id === id)).length === regularExperiments.length && (
            <Badge variant="default" className="text-xs font-bold gap-1">
              <Sparkles className="w-3 h-3" /> Lab Rat Badge Earned!
            </Badge>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...LAB_EXPERIMENTS].sort((a, b) => {
          if (a.isSecret !== b.isSecret) return a.isSecret ? 1 : -1;
          return 0;
        }).map((exp, i) => {
          const IconComp = ICON_MAP[exp.icon] || FlaskConical;
          const locked = isSecretLocked(exp);
          return (
            <motion.div
              key={exp.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
            >
              <Card
                className={`p-5 border-border group relative ${locked ? "opacity-70 cursor-not-allowed" : "cursor-pointer hover-elevate"}`}
                onClick={() => !locked && setSelectedExperiment(exp)}
                data-testid={`card-experiment-${exp.id}`}
              >
                {locked && (
                  <div className="absolute inset-0 rounded-md bg-background/60 dark:bg-background/70 flex flex-col items-center justify-center z-10 gap-2">
                    <Lock className="w-8 h-8 text-muted-foreground" />
                    <span className="text-xs font-bold text-muted-foreground text-center px-4">
                      {exp.unlockRequirement}
                    </span>
                    <div className="flex flex-wrap gap-1 justify-center px-2">
                      {exp.requiredRebirth && rebirthLevel < exp.requiredRebirth && (
                        <Badge variant="outline" className="text-[10px] font-semibold">
                          Rebirth {rebirthLevel}/{exp.requiredRebirth}
                        </Badge>
                      )}
                      {exp.requiredXp && userXp < exp.requiredXp && (
                        <Badge variant="outline" className="text-[10px] font-semibold">
                          {userXp.toLocaleString()}/{exp.requiredXp.toLocaleString()} XP
                        </Badge>
                      )}
                      {exp.requiredBadges && userBadges.length < exp.requiredBadges && (
                        <Badge variant="outline" className="text-[10px] font-semibold">
                          {userBadges.length}/{exp.requiredBadges} badges
                        </Badge>
                      )}
                      {exp.requiredBosses && bossesDefeatedCount < exp.requiredBosses && (
                        <Badge variant="outline" className="text-[10px] font-semibold">
                          {bossesDefeatedCount}/{exp.requiredBosses} bosses
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-12 h-12 rounded-md flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform"
                    style={{ backgroundColor: `${exp.color}20`, color: exp.color }}
                  >
                    <IconComp className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold">{exp.name}</h3>
                      {exp.isSecret && (
                        <Badge variant="secondary" className="text-[10px] font-semibold">
                          <Sparkles className="w-3 h-3 mr-0.5" /> Secret
                        </Badge>
                      )}
                    </div>
                    <Badge variant="outline" className="text-[10px] font-semibold mt-0.5">
                      {exp.category}
                    </Badge>
                  </div>
                  {completedExperiments.includes(exp.id) && (
                    <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" data-testid={`check-experiment-${exp.id}`} />
                  )}
                </div>
                <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                  {exp.description}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {exp.variables.map((v) => (
                    <Badge key={v.name} variant="secondary" className="text-[10px] font-semibold">
                      {v.name}
                    </Badge>
                  ))}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
