import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Swords, CloudLightning, Zap, Bug, Shield, Star, ArrowLeft,
  Heart, Trophy, Play, Sparkles, Target, CheckCircle, XCircle, Timer,
  FlaskConical, Orbit, Lock, Crown
} from "lucide-react";
import { BOSS_BATTLES } from "@/lib/gameData";
import type { BossBattle, BossMutation } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";

const ICON_MAP: Record<string, any> = {
  CloudLightning, Zap, Bug, FlaskConical, Orbit, Shield,
};

interface BossPageProps {
  onAddXP: (amount: number) => void;
  onEarnBadge: (badgeId: string) => void;
  onDefeatBoss: (bossId: string) => void;
  bossesDefeated: Record<string, number>;
}

const BOSS_QUESTIONS: Record<string, { question: string; options: string[]; correct: number; explanation: string }[]> = {
  "chaos-storm": [
    { question: "What causes thunder during a storm?", options: ["Wind speed", "Lightning heating air rapidly", "Cloud collision", "Rain impact"], correct: 1, explanation: "Lightning superheats air to 30,000K, causing rapid expansion!" },
    { question: "Low pressure systems usually bring...", options: ["Clear skies", "Stormy weather", "Dry air", "Cold only"], correct: 1, explanation: "Low pressure allows air to rise, forming clouds and storms!" },
    { question: "How do you weaken a hurricane?", options: ["Add heat", "Move it over cold water", "Increase wind", "Add rain"], correct: 1, explanation: "Hurricanes need warm water - cold water cuts their energy supply!" },
    { question: "The eye of a hurricane is...", options: ["The strongest part", "Calm and clear", "Very rainy", "Invisible"], correct: 1, explanation: "The eye is surprisingly calm while walls around it rage!" },
    { question: "Tornadoes are measured on the...", options: ["Richter scale", "Enhanced Fujita scale", "Beaufort scale", "pH scale"], correct: 1, explanation: "The Enhanced Fujita (EF) scale rates tornado damage 0-5!" },
    { question: "What three things make a thunderstorm?", options: ["Wind, rain, snow", "Moisture, lift, instability", "Heat, cold, pressure", "Clouds, sun, moon"], correct: 1, explanation: "Moisture + lifting force + unstable air = thunderstorm recipe!" },
    { question: "What is the dew point?", options: ["Boiling temperature", "Temperature where air becomes saturated", "Freezing point of rain", "Air density"], correct: 1, explanation: "The dew point is when air can't hold more moisture and condensation begins!" },
    { question: "Cumulonimbus clouds produce...", options: ["Light rain", "Thunderstorms", "Snow only", "Fog"], correct: 1, explanation: "Cumulonimbus are massive storm clouds that bring thunder and lightning!" },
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
    { question: "LED stands for...", options: ["Light Energy Device", "Light Emitting Diode", "Low Energy Display", "Laser Emitting Device"], correct: 1, explanation: "LEDs are Light Emitting Diodes - efficient light sources!" },
    { question: "A short circuit happens when...", options: ["Wire is too long", "Current takes an unintended path", "Battery is full", "Switch is off"], correct: 1, explanation: "Short circuits let current bypass the load, causing overheating!" },
  ],
  "mutation-master": [
    { question: "A mutation is a change in...", options: ["Weather", "DNA sequence", "Gravity", "Temperature"], correct: 1, explanation: "Mutations are changes in the DNA code!" },
    { question: "Which mutation is harmless?", options: ["All are harmful", "Silent mutations", "None exist", "All are helpful"], correct: 1, explanation: "Silent mutations don't change the protein - they're neutral!" },
    { question: "What corrects DNA copying errors?", options: ["White blood cells", "DNA repair enzymes", "Antibodies", "Red blood cells"], correct: 1, explanation: "Special enzymes proofread and fix DNA during copying!" },
    { question: "Genes are sections of DNA that code for...", options: ["Colors only", "Proteins", "Sounds", "Temperature"], correct: 1, explanation: "Genes contain instructions for making specific proteins!" },
    { question: "Genetic variation helps species by...", options: ["Making them identical", "Helping them adapt", "Stopping evolution", "Nothing"], correct: 1, explanation: "Variation means some individuals survive changes better!" },
    { question: "How many chromosomes do humans have?", options: ["23", "46", "12", "100"], correct: 1, explanation: "Humans have 46 chromosomes (23 pairs)!" },
    { question: "What is a dominant trait?", options: ["A weak trait", "A trait that shows when one copy is present", "A hidden trait", "A random trait"], correct: 1, explanation: "Dominant traits only need one copy of the allele to appear!" },
    { question: "DNA stands for...", options: ["Dino Nucleic Acid", "Deoxyribonucleic Acid", "Double Natural Acid", "Direct Nucleus Atom"], correct: 1, explanation: "DNA = Deoxyribonucleic Acid, the molecule of life!" },
  ],
  "professor-meltdown": [
    { question: "What happens when you mix an acid and a base?", options: ["Explosion", "Neutralization reaction", "Nothing", "It freezes"], correct: 1, explanation: "Acids + bases neutralize each other, producing salt and water!" },
    { question: "The pH scale measures...", options: ["Temperature", "How acidic or basic something is", "Weight", "Color"], correct: 1, explanation: "pH ranges from 0 (very acidic) to 14 (very basic), 7 is neutral!" },
    { question: "What state of matter has no fixed shape or volume?", options: ["Solid", "Liquid", "Gas", "Plasma"], correct: 2, explanation: "Gases expand to fill any container - no fixed shape or volume!" },
    { question: "Rust is an example of...", options: ["Physical change", "Chemical reaction", "Freezing", "Melting"], correct: 1, explanation: "Rust forms when iron reacts with oxygen - a chemical change!" },
    { question: "What gas do we breathe out?", options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Helium"], correct: 2, explanation: "We exhale carbon dioxide (CO2) as a waste product of respiration!" },
    { question: "An exothermic reaction...", options: ["Absorbs heat", "Releases heat", "Has no effect", "Creates light only"], correct: 1, explanation: "Exothermic reactions release energy as heat - like fire!" },
    { question: "The smallest particle of an element is...", options: ["A molecule", "An atom", "A cell", "An electron"], correct: 1, explanation: "Atoms are the building blocks of all elements!" },
    { question: "Baking soda and vinegar produce...", options: ["Oxygen", "Carbon dioxide gas", "Hydrogen", "Nothing"], correct: 1, explanation: "This classic reaction produces CO2 gas - that's the fizz!" },
  ],
  "gravity-king": [
    { question: "What keeps planets orbiting the Sun?", options: ["Magnets", "Gravity", "Wind", "Light"], correct: 1, explanation: "The Sun's gravitational pull keeps planets in their orbits!" },
    { question: "Objects fall at the same rate regardless of...", options: ["Shape", "Color", "Mass (in vacuum)", "Temperature"], correct: 2, explanation: "In a vacuum, all objects fall at the same rate regardless of mass!" },
    { question: "What is the unit of force?", options: ["Watts", "Newtons", "Ohms", "Hertz"], correct: 1, explanation: "Force is measured in Newtons, named after Sir Isaac Newton!" },
    { question: "Newton's first law is about...", options: ["Acceleration", "Inertia", "Gravity only", "Energy"], correct: 1, explanation: "Objects at rest stay at rest, moving objects keep moving - that's inertia!" },
    { question: "Weight is different from mass because...", options: ["They're the same", "Weight depends on gravity", "Mass changes location", "Weight is always more"], correct: 1, explanation: "Weight = mass x gravity. You'd weigh less on the Moon but have the same mass!" },
    { question: "Terminal velocity is when...", options: ["You stop moving", "Air resistance equals gravity", "Speed doubles", "You reach space"], correct: 1, explanation: "At terminal velocity, drag force equals gravitational force - no more acceleration!" },
    { question: "Which has more gravity?", options: ["Moon", "Mars", "Jupiter", "Mercury"], correct: 2, explanation: "Jupiter is massive - its gravity is 2.4 times Earth's!" },
    { question: "An object in free fall experiences...", options: ["No gravity", "Weightlessness", "Double weight", "Negative gravity"], correct: 1, explanation: "In free fall, everything falls together creating the sensation of weightlessness!" },
  ],
  "plague-lord": [
    { question: "White blood cells fight...", options: ["Hunger", "Pathogens", "Gravity", "Heat"], correct: 1, explanation: "White blood cells are your immune system's warriors against germs!" },
    { question: "Vaccines work by...", options: ["Killing all germs", "Teaching your immune system to recognize threats", "Adding vitamins", "Removing blood"], correct: 1, explanation: "Vaccines train your immune system with weakened or inactive pathogens!" },
    { question: "Bacteria are ___ organisms.", options: ["Multi-celled", "Single-celled", "Not living", "Plant"], correct: 1, explanation: "Most bacteria are single-celled microorganisms!" },
    { question: "Antibiotics treat ___ infections.", options: ["Viral", "Bacterial", "All", "None"], correct: 1, explanation: "Antibiotics only work against bacteria, NOT viruses!" },
    { question: "The body's first defense against germs is...", options: ["Medicine", "Skin", "Bones", "Brain"], correct: 1, explanation: "Your skin is the first barrier preventing pathogens from entering!" },
    { question: "Viruses need ___ to reproduce.", options: ["Water", "A host cell", "Sunlight", "Soil"], correct: 1, explanation: "Viruses hijack host cells to make copies of themselves!" },
    { question: "Fever helps fight infection by...", options: ["Cooling the body", "Making germs grow", "Slowing pathogen growth", "Nothing useful"], correct: 2, explanation: "Higher body temperature slows down many pathogens and boosts immune response!" },
    { question: "Antibodies are shaped like...", options: ["Circles", "Y-shaped proteins", "Squares", "Triangles"], correct: 1, explanation: "Antibodies are Y-shaped proteins that lock onto specific antigens!" },
  ],
};

function getBossForm(boss: BossBattle, defeatCount: number): { name: string; title: string; description: string; icon: string; gradient: string; phases: number; difficulty: string; reward: string; badgeId: string; mutationLevel: number } {
  if (defeatCount === 0 || boss.mutations.length === 0) {
    return { name: boss.name, title: boss.title, description: boss.description, icon: boss.icon, gradient: boss.gradient, phases: boss.phases, difficulty: boss.difficulty, reward: boss.reward, badgeId: boss.badgeId, mutationLevel: 0 };
  }
  const mutIdx = Math.min(defeatCount - 1, boss.mutations.length - 1);
  const mut = boss.mutations[mutIdx];
  return { name: mut.name, title: mut.title, description: mut.description, icon: mut.icon, gradient: mut.gradient, phases: mut.phases, difficulty: mut.difficulty, reward: mut.reward, badgeId: mut.badgeId, mutationLevel: mutIdx + 1 };
}

function BossFight({ boss, bossForm, onComplete, onBack }: { boss: BossBattle; bossForm: ReturnType<typeof getBossForm>; onComplete: (won: boolean) => void; onBack: () => void }) {
  const allQuestions = BOSS_QUESTIONS[boss.id] || [];
  const questionCount = Math.min(allQuestions.length, bossForm.phases + 3);
  const questions = allQuestions.slice(0, questionCount);

  const [phase, setPhase] = useState(0);
  const [bossHP, setBossHP] = useState(100);
  const [playerHP, setPlayerHP] = useState(100);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);

  const wrongDamage = bossForm.mutationLevel === 0 ? 25 : bossForm.mutationLevel === 1 ? 30 : 35;

  const handleAnswer = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    setShowExplanation(true);

    const isCorrect = idx === questions[currentQ].correct;
    const damage = 100 / questions.length + 5;
    const nextBossHP = isCorrect ? Math.max(0, bossHP - damage) : bossHP;
    const nextPlayerHP = isCorrect ? playerHP : Math.max(0, playerHP - wrongDamage);

    setBossHP(nextBossHP);
    setPlayerHP(nextPlayerHP);

    setTimeout(() => {
      setSelected(null);
      setShowExplanation(false);

      if (nextBossHP <= 0) {
        setWon(true);
        setGameOver(true);
      } else if (nextPlayerHP <= 0) {
        setWon(false);
        setGameOver(true);
      } else if (currentQ + 1 >= questions.length) {
        setWon(nextBossHP < 30);
        setGameOver(true);
      } else {
        setCurrentQ((q) => q + 1);
        if ((currentQ + 1) % Math.ceil(questions.length / bossForm.phases) === 0) {
          setPhase((p) => p + 1);
        }
      }
    }, 2000);
  };

  if (gameOver) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full">
          <Card className={`p-8 text-center border-border`}>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }}>
              {won ? (
                <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
              ) : (
                <Shield className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              )}
            </motion.div>
            <h1 className="text-3xl font-black mb-2" data-testid="text-boss-result">
              {won ? "BOSS DEFEATED!" : "Try Again!"}
            </h1>
            <p className="text-muted-foreground font-medium mb-2">
              {won
                ? `You defeated ${bossForm.name}! Incredible science knowledge!`
                : `${bossForm.name} was too powerful this time. Keep learning and try again!`}
            </p>
            {won && bossForm.mutationLevel < boss.mutations.length && (
              <p className="text-sm font-bold text-orange-500 mb-4">
                The boss is mutating... A stronger form awaits!
              </p>
            )}
            <div className="flex gap-3 justify-center mt-4">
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
  const IconComp = ICON_MAP[bossForm.icon] || Swords;

  return (
    <div className="min-h-screen max-w-3xl mx-auto px-4 py-6">
      <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 font-semibold mb-4" data-testid="button-quit-boss">
        <ArrowLeft className="w-4 h-4" /> Retreat
      </Button>

      {bossForm.mutationLevel > 0 && (
        <div className="mb-4 flex items-center gap-2">
          <Badge variant="destructive" className="text-xs font-bold gap-1">
            <Sparkles className="w-3 h-3" /> Mutation Level {bossForm.mutationLevel}
          </Badge>
          <span className="text-xs text-muted-foreground font-semibold">{bossForm.difficulty} Difficulty</span>
        </div>
      )}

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

        <Card className={`p-4 border-border bg-gradient-to-br ${bossForm.gradient} text-white border-0`}>
          <div className="flex items-center gap-2 mb-2">
            <IconComp className="w-4 h-4" />
            <span className="text-sm font-bold">{bossForm.name}</span>
          </div>
          <div className="w-full bg-black/20 rounded-full h-4 overflow-visible">
            <motion.div
              className="h-full rounded-full bg-white/80"
              animate={{ width: `${bossHP}%` }}
            />
          </div>
          <p className="text-xs text-white/80 mt-1 font-semibold">{Math.round(bossHP)}% - Phase {phase + 1}/{bossForm.phases}</p>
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

export default function BossesPage({ onAddXP, onEarnBadge, onDefeatBoss, bossesDefeated }: BossPageProps) {
  const [fightingBoss, setFightingBoss] = useState<BossBattle | null>(null);
  const [fightingForm, setFightingForm] = useState<ReturnType<typeof getBossForm> | null>(null);

  const startFight = (boss: BossBattle) => {
    const defeatCount = bossesDefeated[boss.id] || 0;
    const form = getBossForm(boss, defeatCount);
    setFightingBoss(boss);
    setFightingForm(form);
  };

  if (fightingBoss && fightingForm) {
    return (
      <BossFight
        boss={fightingBoss}
        bossForm={fightingForm}
        onBack={() => { setFightingBoss(null); setFightingForm(null); }}
        onComplete={(won) => {
          if (won) {
            const xpReward = fightingForm.mutationLevel === 0 ? 500 : fightingForm.mutationLevel === 1 ? 750 : 1500;
            onAddXP(xpReward);
            onEarnBadge(fightingForm.badgeId);
            onDefeatBoss(fightingBoss.id);
            const allDefeated = BOSS_BATTLES.every(b => (bossesDefeated[b.id] || 0) > 0 || b.id === fightingBoss.id);
            if (allDefeated) onEarnBadge("boss-slayer");
          }
          setFightingBoss(null);
          setFightingForm(null);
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
          Face science-themed bosses! Defeat them and watch them mutate into stronger forms!
        </p>
      </div>

      <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {BOSS_BATTLES.map((boss, i) => {
          const defeatCount = bossesDefeated[boss.id] || 0;
          const form = getBossForm(boss, defeatCount);
          const IconComp = ICON_MAP[form.icon] || Swords;
          const maxMutations = boss.mutations.length;

          return (
            <motion.div
              key={boss.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <Card className={`border-0 bg-gradient-to-br ${form.gradient} text-white relative group`} data-testid={`card-boss-${boss.id}`}>
                <div className="absolute inset-0 bg-black/15 rounded-md" />
                <div className="relative p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-14 h-14 rounded-md bg-white/20 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                      <IconComp className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-white/70">{form.title}</p>
                      <h3 className="text-xl font-black">{form.name}</h3>
                    </div>
                  </div>

                  {defeatCount > 0 && (
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="secondary" className="text-[10px] font-bold bg-white/20 text-white border-white/20 gap-1">
                        <Crown className="w-3 h-3" /> Defeated {defeatCount}x
                      </Badge>
                      {defeatCount <= maxMutations && (
                        <Badge variant="secondary" className="text-[10px] font-bold bg-red-500/30 text-white border-red-500/20 gap-1">
                          <Sparkles className="w-3 h-3" /> MUTATED!
                        </Badge>
                      )}
                    </div>
                  )}

                  <p className="text-sm text-white/85 mb-4 leading-relaxed">
                    {form.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {boss.scienceConcepts.map((concept) => (
                      <Badge key={concept} variant="secondary" className="text-[10px] font-bold bg-white/15 text-white border-white/15">
                        {concept}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2 mb-4 text-xs text-white/70 font-semibold">
                    <span>{form.phases} Phases</span>
                    <span>{form.difficulty} Difficulty</span>
                  </div>

                  <div className="flex items-center gap-2 mb-4 text-xs">
                    <Trophy className="w-4 h-4 text-yellow-300" />
                    <span className="font-bold text-yellow-200">{form.reward}</span>
                  </div>

                  {defeatCount > 0 && defeatCount <= maxMutations && (
                    <div className="flex items-center gap-1.5 mb-3 text-[10px] text-white/60 font-semibold">
                      <span>Mutation {Math.min(defeatCount, maxMutations)}/{maxMutations}</span>
                      <div className="flex gap-1">
                        {Array.from({ length: maxMutations }).map((_, mi) => (
                          <div key={mi} className={`w-2 h-2 rounded-full ${mi < defeatCount ? "bg-red-400" : "bg-white/20"}`} />
                        ))}
                      </div>
                    </div>
                  )}

                  <Button
                    variant="secondary"
                    className="w-full gap-2 font-bold bg-white/20 text-white border-white/20"
                    onClick={() => startFight(boss)}
                    data-testid={`button-fight-${boss.id}`}
                  >
                    <Swords className="w-4 h-4" /> {defeatCount > 0 ? "Challenge Again" : "Challenge Boss"}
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
            <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" />
            <span>Defeated bosses MUTATE into stronger forms with more phases and harder challenges! Each boss has 2 mutation levels.</span>
          </li>
          <li className="flex items-start gap-2">
            <Shield className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" />
            <span>Each form awards its own unique badge. Defeat all bosses to earn the Boss Slayer badge!</span>
          </li>
        </ul>
      </Card>
    </div>
  );
}
