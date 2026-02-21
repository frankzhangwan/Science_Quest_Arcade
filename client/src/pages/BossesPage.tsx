import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Swords, CloudLightning, Zap, Bug, Shield, Star, ArrowLeft,
  Heart, Trophy, Play, Sparkles, Target, CheckCircle, XCircle, Timer
} from "lucide-react";
import { BOSS_BATTLES } from "@/lib/gameData";
import type { BossBattle } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";

const ICON_MAP: Record<string, any> = {
  CloudLightning, Zap, Bug,
};

interface BossPageProps {
  onAddXP: (amount: number) => void;
  onEarnBadge: (badgeId: string) => void;
}

const BOSS_QUESTIONS: Record<string, { question: string; options: string[]; correct: number; explanation: string }[]> = {
  "chaos-storm": [
    { question: "What causes thunder during a storm?", options: ["Wind speed", "Lightning heating air rapidly", "Cloud collision", "Rain impact"], correct: 1, explanation: "Lightning superheats air to 30,000K, causing rapid expansion!" },
    { question: "Low pressure systems usually bring...", options: ["Clear skies", "Stormy weather", "Dry air", "Cold only"], correct: 1, explanation: "Low pressure allows air to rise, forming clouds and storms!" },
    { question: "How do you weaken a hurricane?", options: ["Add heat", "Move it over cold water", "Increase wind", "Add rain"], correct: 1, explanation: "Hurricanes need warm water - cold water cuts their energy supply!" },
    { question: "The eye of a hurricane is...", options: ["The strongest part", "Calm and clear", "Very rainy", "Invisible"], correct: 1, explanation: "The eye is surprisingly calm while walls around it rage!" },
    { question: "Tornadoes are measured on the...", options: ["Richter scale", "Enhanced Fujita scale", "Beaufort scale", "pH scale"], correct: 1, explanation: "The Enhanced Fujita (EF) scale rates tornado damage 0-5!" },
    { question: "What three things make a thunderstorm?", options: ["Wind, rain, snow", "Moisture, lift, instability", "Heat, cold, pressure", "Clouds, sun, moon"], correct: 1, explanation: "Moisture + lifting force + unstable air = thunderstorm recipe!" },
  ],
  "dr-blackout": [
    { question: "What happens if you add more batteries in series?", options: ["Less power", "More voltage", "Less light", "Nothing"], correct: 1, explanation: "Batteries in series add their voltages together!" },
    { question: "A fuse protects a circuit by...", options: ["Adding power", "Melting to break the circuit", "Increasing speed", "Making noise"], correct: 1, explanation: "Fuses melt when too much current flows, breaking the circuit safely!" },
    { question: "Which material conducts electricity best?", options: ["Wood", "Rubber", "Copper", "Glass"], correct: 2, explanation: "Copper is an excellent conductor used in most wires!" },
    { question: "Ohm's Law states V = ...", options: ["I + R", "I x R", "I / R", "I - R"], correct: 1, explanation: "Voltage = Current x Resistance (V = IR)!" },
    { question: "In parallel circuits, each branch gets...", options: ["Less voltage", "Same voltage", "No voltage", "Double voltage"], correct: 1, explanation: "Each branch in parallel gets the full voltage!" },
    { question: "To restore power, you need a ___ circuit.", options: ["Open", "Broken", "Closed", "Empty"], correct: 2, explanation: "Current only flows in a closed, complete circuit!" },
    { question: "Static electricity is caused by...", options: ["Moving water", "Charge buildup from friction", "Magnets", "Gravity"], correct: 1, explanation: "Rubbing materials transfers electrons, building up charge!" },
    { question: "What unit measures resistance?", options: ["Amps", "Volts", "Ohms", "Watts"], correct: 2, explanation: "Resistance is measured in Ohms (named after Georg Ohm)!" },
  ],
  "mutation-master": [
    { question: "A mutation is a change in...", options: ["Weather", "DNA sequence", "Gravity", "Temperature"], correct: 1, explanation: "Mutations are changes in the DNA code!" },
    { question: "Which mutation is harmless?", options: ["All are harmful", "Silent mutations", "None exist", "All are helpful"], correct: 1, explanation: "Silent mutations don't change the protein - they're neutral!" },
    { question: "What corrects DNA copying errors?", options: ["White blood cells", "DNA repair enzymes", "Antibodies", "Red blood cells"], correct: 1, explanation: "Special enzymes proofread and fix DNA during copying!" },
    { question: "Genes are sections of DNA that code for...", options: ["Colors only", "Proteins", "Sounds", "Temperature"], correct: 1, explanation: "Genes contain instructions for making specific proteins!" },
    { question: "Genetic variation helps species by...", options: ["Making them identical", "Helping them adapt", "Stopping evolution", "Nothing"], correct: 1, explanation: "Variation means some individuals survive changes better!" },
    { question: "How many chromosomes do humans have?", options: ["23", "46", "12", "100"], correct: 1, explanation: "Humans have 46 chromosomes (23 pairs)!" },
  ],
};

function BossFight({ boss, onComplete, onBack }: { boss: BossBattle; onComplete: (won: boolean) => void; onBack: () => void }) {
  const questions = BOSS_QUESTIONS[boss.id] || [];
  const [phase, setPhase] = useState(0);
  const [bossHP, setBossHP] = useState(100);
  const [playerHP, setPlayerHP] = useState(100);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);

  const handleAnswer = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    setShowExplanation(true);

    const isCorrect = idx === questions[currentQ].correct;
    if (isCorrect) {
      const damage = 100 / questions.length + 5;
      setBossHP((hp) => Math.max(0, hp - damage));
    } else {
      setPlayerHP((hp) => Math.max(0, hp - 25));
    }

    setTimeout(() => {
      setSelected(null);
      setShowExplanation(false);

      const newBossHP = isCorrect ? Math.max(0, bossHP - (100 / questions.length + 5)) : bossHP;
      const newPlayerHP = isCorrect ? playerHP : Math.max(0, playerHP - 25);

      if (newBossHP <= 0) {
        setWon(true);
        setGameOver(true);
      } else if (newPlayerHP <= 0) {
        setWon(false);
        setGameOver(true);
      } else if (currentQ + 1 >= questions.length) {
        setWon(newBossHP < 30);
        setGameOver(true);
      } else {
        setCurrentQ((q) => q + 1);
        if ((currentQ + 1) % Math.ceil(questions.length / boss.phases) === 0) {
          setPhase((p) => p + 1);
        }
      }
    }, 2000);
  };

  if (gameOver) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full">
          <Card className={`p-8 text-center border-border ${won ? "" : ""}`}>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }}>
              {won ? (
                <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
              ) : (
                <Shield className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              )}
            </motion.div>
            <h1 className="text-3xl font-black mb-2">
              {won ? "BOSS DEFEATED!" : "Try Again!"}
            </h1>
            <p className="text-muted-foreground font-medium mb-6">
              {won
                ? `You defeated ${boss.name}! Incredible science knowledge!`
                : `${boss.name} was too powerful this time. Keep learning and try again!`}
            </p>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={onBack} className="gap-2 font-bold" data-testid="button-back-bosses">
                <ArrowLeft className="w-4 h-4" /> Back
              </Button>
              <Button onClick={() => onComplete(won)} className="gap-2 font-bold" data-testid="button-collect-boss-reward">
                <Sparkles className="w-4 h-4" /> {won ? "Collect Reward" : "Continue"}
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  const q = questions[currentQ];
  const IconComp = ICON_MAP[boss.icon] || Swords;

  return (
    <div className="min-h-screen max-w-3xl mx-auto px-4 py-6">
      <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 font-semibold mb-4" data-testid="button-quit-boss">
        <ArrowLeft className="w-4 h-4" /> Retreat
      </Button>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <Card className="p-4 border-border">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-bold">Your HP</span>
          </div>
          <div className="w-full bg-muted rounded-full h-4 overflow-visible">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-500"
              animate={{ width: `${playerHP}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1 font-semibold">{Math.round(playerHP)}%</p>
        </Card>

        <Card className={`p-4 border-border bg-gradient-to-br ${boss.gradient} text-white border-0`}>
          <div className="flex items-center gap-2 mb-2">
            <IconComp className="w-4 h-4" />
            <span className="text-sm font-bold">{boss.name}</span>
          </div>
          <div className="w-full bg-black/20 rounded-full h-4 overflow-visible">
            <motion.div
              className="h-full rounded-full bg-white/80"
              animate={{ width: `${bossHP}%` }}
            />
          </div>
          <p className="text-xs text-white/80 mt-1 font-semibold">{Math.round(bossHP)}% - Phase {phase + 1}/{boss.phases}</p>
        </Card>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQ}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
        >
          <Card className="p-6 mb-4 border-border">
            <Badge variant="secondary" className="mb-2 text-xs font-bold">
              <Target className="w-3 h-3 mr-1" /> Attack {currentQ + 1}/{questions.length}
            </Badge>
            <h2 className="text-lg font-bold">{q.question}</h2>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {q.options.map((opt, i) => {
              let extraClass = "";
              if (selected !== null) {
                if (i === q.correct) extraClass = "border-emerald-500 bg-emerald-500/10";
                else if (i === selected) extraClass = "border-red-500 bg-red-500/10";
              }

              return (
                <Card
                  key={i}
                  className={`p-4 cursor-pointer border-2 border-border ${extraClass} ${selected === null ? "hover-elevate" : ""}`}
                  onClick={() => handleAnswer(i)}
                  data-testid={`button-boss-answer-${i}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-md flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                      selected !== null && i === q.correct ? "bg-emerald-500 text-white" :
                      selected === i && i !== q.correct ? "bg-red-500 text-white" : "bg-muted text-muted-foreground"
                    }`}>
                      {selected !== null && i === q.correct ? <CheckCircle className="w-5 h-5" /> :
                       selected === i && i !== q.correct ? <XCircle className="w-5 h-5" /> :
                       String.fromCharCode(65 + i)}
                    </div>
                    <span className="font-semibold text-sm">{opt}</span>
                  </div>
                </Card>
              );
            })}
          </div>

          {showExplanation && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="p-4 mt-4 border-border bg-blue-500/5 border-blue-500/20">
                <p className="text-sm font-semibold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-500" />
                  {q.explanation}
                </p>
              </Card>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function BossesPage({ onAddXP, onEarnBadge }: BossPageProps) {
  const [fightingBoss, setFightingBoss] = useState<BossBattle | null>(null);

  if (fightingBoss) {
    return (
      <BossFight
        boss={fightingBoss}
        onBack={() => setFightingBoss(null)}
        onComplete={(won) => {
          if (won) {
            onAddXP(500);
            onEarnBadge("boss-slayer");
          }
          setFightingBoss(null);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-black flex items-center gap-3">
          <Swords className="w-8 h-8 text-red-500" /> Boss Battles
        </h1>
        <p className="text-muted-foreground font-medium mt-1">
          Face science-themed bosses! Use everything you've learned to defeat them.
        </p>
      </div>

      <div className="grid sm:grid-cols-1 lg:grid-cols-3 gap-6">
        {BOSS_BATTLES.map((boss, i) => {
          const IconComp = ICON_MAP[boss.icon] || Swords;
          return (
            <motion.div
              key={boss.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <Card className={`border-0 bg-gradient-to-br ${boss.gradient} text-white relative group`}>
                <div className="absolute inset-0 bg-black/15 rounded-md" />
                <div className="relative p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-14 h-14 rounded-md bg-white/20 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                      <IconComp className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-white/70">{boss.title}</p>
                      <h3 className="text-xl font-black">{boss.name}</h3>
                    </div>
                  </div>

                  <p className="text-sm text-white/85 mb-4 leading-relaxed">
                    {boss.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {boss.scienceConcepts.map((concept) => (
                      <Badge key={concept} variant="secondary" className="text-[10px] font-bold bg-white/15 text-white border-white/15">
                        {concept}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2 mb-4 text-xs text-white/70 font-semibold">
                    <span>{boss.phases} Phases</span>
                    <span>{boss.difficulty} Difficulty</span>
                  </div>

                  <div className="flex items-center gap-2 mb-4 text-xs">
                    <Trophy className="w-4 h-4 text-yellow-300" />
                    <span className="font-bold text-yellow-200">{boss.reward}</span>
                  </div>

                  <Button
                    variant="secondary"
                    className="w-full gap-2 font-bold bg-white/20 text-white border-white/20"
                    onClick={() => setFightingBoss(boss)}
                    data-testid={`button-fight-${boss.id}`}
                  >
                    <Swords className="w-4 h-4" /> Challenge Boss
                  </Button>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <Card className="p-6 mt-8 border-border bg-muted/50">
        <h2 className="font-bold mb-3 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" /> How Boss Battles Work
        </h2>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <Target className="w-4 h-4 flex-shrink-0 mt-0.5 text-purple-500" />
            <span>Each boss tests you on multiple science topics you've practiced in the arcade games.</span>
          </li>
          <li className="flex items-start gap-2">
            <Heart className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" />
            <span>Wrong answers deal damage to your HP. Lose all HP and you'll need to try again!</span>
          </li>
          <li className="flex items-start gap-2">
            <Star className="w-4 h-4 flex-shrink-0 mt-0.5 text-yellow-500" />
            <span>Correct answers damage the boss. Drain all boss HP to win amazing rewards!</span>
          </li>
          <li className="flex items-start gap-2">
            <Shield className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" />
            <span>Practice in the Arcade and Lab to prepare for these epic encounters!</span>
          </li>
        </ul>
      </Card>
    </div>
  );
}
