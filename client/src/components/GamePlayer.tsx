import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft, Star, Zap, Trophy, Heart, Timer, Play, RotateCcw,
  CheckCircle, XCircle, ArrowRight, Sparkles
} from "lucide-react";
import type { GameMode } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";

interface GamePlayerProps {
  game: GameMode;
  onBack: () => void;
  onComplete: (score: number) => void;
}

interface Question {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

const GAME_QUESTIONS: Record<string, Question[]> = {
  "gravity-dash": [
    { question: "Which planet has the strongest gravity?", options: ["Mars", "Earth", "Jupiter", "Moon"], correct: 2, explanation: "Jupiter is the largest planet and has gravity 2.4x stronger than Earth!" },
    { question: "On the Moon, you would weigh...", options: ["More", "The same", "About 1/6 of Earth weight", "Nothing"], correct: 2, explanation: "The Moon's gravity is about 1/6 of Earth's!" },
    { question: "What determines a planet's gravity?", options: ["Color", "Distance from sun", "Mass and size", "Temperature"], correct: 2, explanation: "Gravity depends on mass and radius!" },
    { question: "Where would you jump highest?", options: ["Earth", "Mars", "Moon", "Jupiter"], correct: 2, explanation: "The Moon has the weakest gravity of these options!" },
    { question: "Gravity pulls objects toward the...", options: ["Sky", "Center of mass", "Equator", "North pole"], correct: 1, explanation: "Gravity pulls everything toward the center of mass!" },
  ],
  "dna-decoder": [
    { question: "Adenine (A) always pairs with...", options: ["Guanine", "Cytosine", "Thymine", "Adenine"], correct: 2, explanation: "A-T is one of the two base pairs in DNA!" },
    { question: "Guanine (G) always pairs with...", options: ["Thymine", "Adenine", "Cytosine", "Guanine"], correct: 2, explanation: "G-C is the other base pair in DNA!" },
    { question: "What shape is DNA?", options: ["Circle", "Square", "Double helix", "Triangle"], correct: 2, explanation: "DNA is a famous double helix shape!" },
    { question: "DNA stands for...", options: ["Digital Nano Acid", "Deoxyribonucleic Acid", "Double Nucleic Acid", "Dynamic Natural Acid"], correct: 1, explanation: "Deoxyribonucleic Acid is the full name!" },
    { question: "Where is DNA found in cells?", options: ["Cell wall", "Nucleus", "Membrane", "Outside"], correct: 1, explanation: "DNA lives in the nucleus of cells!" },
  ],
  "circuit-crafter": [
    { question: "What flows through a circuit?", options: ["Water", "Air", "Electric current", "Light"], correct: 2, explanation: "Electric current (electrons) flows through circuits!" },
    { question: "A circuit must be ___ for current to flow.", options: ["Open", "Closed/Complete", "Broken", "Empty"], correct: 1, explanation: "Current can only flow in a complete, closed circuit!" },
    { question: "In a series circuit, if one bulb breaks...", options: ["Others get brighter", "All go out", "Nothing happens", "Battery explodes"], correct: 1, explanation: "In series, breaking one part stops all current flow!" },
    { question: "What unit measures electric current?", options: ["Volts", "Watts", "Amperes", "Ohms"], correct: 2, explanation: "Current is measured in Amperes (Amps)!" },
    { question: "Batteries provide the ___ in a circuit.", options: ["Resistance", "Voltage", "Weight", "Color"], correct: 1, explanation: "Batteries provide voltage - the 'push' for electrons!" },
  ],
  "chemistry-mixer": [
    { question: "Mixing baking soda and vinegar creates...", options: ["Nothing", "CO2 gas bubbles", "Gold", "Ice"], correct: 1, explanation: "This famous reaction produces carbon dioxide gas!" },
    { question: "Water's chemical formula is...", options: ["CO2", "H2O", "O2", "NaCl"], correct: 1, explanation: "H2O means 2 hydrogen atoms + 1 oxygen atom!" },
    { question: "What does pH measure?", options: ["Temperature", "Weight", "Acidity/alkalinity", "Speed"], correct: 2, explanation: "pH tells us how acidic or basic a substance is!" },
    { question: "Rust is caused by iron reacting with...", options: ["Sugar", "Oxygen and water", "Plastic", "Sound"], correct: 1, explanation: "Iron + oxygen + water = iron oxide (rust)!" },
    { question: "Salt's chemical name is...", options: ["Carbon dioxide", "Sodium chloride", "Hydrogen", "Calcium"], correct: 1, explanation: "Table salt is sodium chloride (NaCl)!" },
  ],
  "time-travel-scientist": [
    { question: "Who discovered gravity watching an apple fall?", options: ["Einstein", "Newton", "Galileo", "Darwin"], correct: 1, explanation: "Isaac Newton famously observed a falling apple!" },
    { question: "Who proposed the theory of evolution?", options: ["Newton", "Einstein", "Darwin", "Curie"], correct: 2, explanation: "Charles Darwin proposed natural selection!" },
    { question: "Marie Curie discovered...", options: ["Gravity", "Radioactivity", "Electricity", "DNA"], correct: 1, explanation: "Marie Curie pioneered research on radioactivity!" },
    { question: "The first telescope was used by...", options: ["Darwin", "Curie", "Galileo", "Newton"], correct: 2, explanation: "Galileo first used telescopes to study the sky!" },
    { question: "Who developed the theory of relativity?", options: ["Newton", "Einstein", "Hawking", "Bohr"], correct: 1, explanation: "Albert Einstein published his theory of relativity!" },
  ],
  "element-arena": [
    { question: "What is the lightest element?", options: ["Helium", "Hydrogen", "Oxygen", "Carbon"], correct: 1, explanation: "Hydrogen has just 1 proton - the lightest!" },
    { question: "Noble gases are special because they...", options: ["Glow in dark", "Don't react easily", "Are heavy", "Are liquid"], correct: 1, explanation: "Noble gases have full electron shells - very stable!" },
    { question: "Gold's chemical symbol is...", options: ["Go", "Gd", "Au", "Ag"], correct: 2, explanation: "Au comes from the Latin word 'aurum'!" },
    { question: "How many elements are in the periodic table?", options: ["50", "100", "118", "200"], correct: 2, explanation: "There are currently 118 confirmed elements!" },
    { question: "Iron's chemical symbol is...", options: ["Ir", "In", "Fe", "I"], correct: 2, explanation: "Fe comes from the Latin 'ferrum'!" },
  ],
  "ecosystem-builder": [
    { question: "What do producers create?", options: ["Heat", "Food/Energy", "Water", "Soil"], correct: 1, explanation: "Producers (plants) create food through photosynthesis!" },
    { question: "A food chain starts with...", options: ["Predators", "Humans", "Producers/Plants", "Decomposers"], correct: 2, explanation: "Food chains always start with producers!" },
    { question: "What happens if predators disappear?", options: ["Nothing", "Prey overpopulates", "Plants die", "It rains more"], correct: 1, explanation: "Without predators, prey populations grow out of control!" },
    { question: "Decomposers help by...", options: ["Eating predators", "Breaking down dead matter", "Making rain", "Creating oxygen"], correct: 1, explanation: "Decomposers recycle nutrients back into the ecosystem!" },
    { question: "Biodiversity means...", options: ["Big animals", "Variety of life", "Deep oceans", "Hot weather"], correct: 1, explanation: "Biodiversity is the variety of different living things!" },
  ],
  "physics-puzzle-rooms": [
    { question: "A lever helps you by...", options: ["Creating energy", "Multiplying force", "Making things lighter", "Stopping gravity"], correct: 1, explanation: "Levers multiply the force you apply!" },
    { question: "Energy cannot be ___ or ___.", options: ["Seen or heard", "Created or destroyed", "Hot or cold", "Fast or slow"], correct: 1, explanation: "Energy is always conserved - just transformed!" },
    { question: "Friction is a force that...", options: ["Speeds things up", "Creates gravity", "Slows things down", "Makes things lighter"], correct: 2, explanation: "Friction opposes motion and slows things down!" },
    { question: "A ramp is a type of...", options: ["Lever", "Simple machine", "Motor", "Battery"], correct: 1, explanation: "Ramps (inclined planes) are one of 6 simple machines!" },
    { question: "Magnets attract objects made of...", options: ["Wood", "Plastic", "Iron/Steel", "Glass"], correct: 2, explanation: "Magnets attract ferromagnetic materials like iron!" },
  ],
  "weather-commander": [
    { question: "Rain forms when water vapor...", options: ["Heats up", "Condenses", "Freezes instantly", "Evaporates more"], correct: 1, explanation: "Water vapor condenses into droplets that form rain!" },
    { question: "Low air pressure usually brings...", options: ["Sunny weather", "Stormy weather", "Snow only", "Earthquakes"], correct: 1, explanation: "Low pressure areas often bring clouds and storms!" },
    { question: "Thunder is caused by...", options: ["Clouds bumping", "Lightning heating air", "Wind speed", "Rain falling"], correct: 1, explanation: "Lightning superheats air, causing it to expand rapidly - BOOM!" },
    { question: "The water cycle includes evaporation, condensation, and...", options: ["Freezing", "Burning", "Precipitation", "Melting"], correct: 2, explanation: "Precipitation (rain/snow) completes the water cycle!" },
    { question: "Hurricanes form over...", options: ["Mountains", "Warm ocean water", "Deserts", "Cold land"], correct: 1, explanation: "Warm ocean water fuels hurricane formation!" },
  ],
  "microbe-defender": [
    { question: "White blood cells help by...", options: ["Carrying oxygen", "Fighting germs", "Making bones", "Digesting food"], correct: 1, explanation: "White blood cells are your body's defenders!" },
    { question: "Vaccines work by...", options: ["Killing all germs", "Training your immune system", "Making you stronger", "Adding vitamins"], correct: 1, explanation: "Vaccines teach your immune system to recognize threats!" },
    { question: "Antibodies are shaped like the letter...", options: ["X", "O", "Y", "S"], correct: 2, explanation: "Antibodies have a Y-shape to grab onto germs!" },
    { question: "Your first line of defense against germs is...", options: ["Medicine", "Skin", "White blood cells", "Bones"], correct: 1, explanation: "Skin is a physical barrier keeping germs out!" },
    { question: "Bacteria are different from viruses because bacteria...", options: ["Are bigger", "Are living cells", "Don't exist", "Are invisible"], correct: 1, explanation: "Bacteria are living single-celled organisms!" },
  ],
};

const SECRET_QUESTIONS: Record<string, Question[]> = {
  "space-architect": [
    { question: "What provides oxygen on a space station?", options: ["Windows", "Electrolysis of water", "Trees", "Fans"], correct: 1, explanation: "Water is split into oxygen and hydrogen through electrolysis!" },
    { question: "Why do space stations orbit Earth?", options: ["Engines push them", "They're falling around Earth", "Magic", "Wind"], correct: 1, explanation: "Orbiting is actually free-falling around Earth continuously!" },
    { question: "Solar panels on a space station convert...", options: ["Wind to power", "Sunlight to electricity", "Heat to cold", "Water to fuel"], correct: 1, explanation: "Photovoltaic cells convert sunlight directly into electricity!" },
    { question: "In microgravity, flames are...", options: ["Taller", "Spherical", "Impossible", "Blue only"], correct: 1, explanation: "Without gravity, hot air doesn't rise - flames become spheres!" },
    { question: "The ISS travels at about...", options: ["100 mph", "1,000 mph", "17,500 mph", "Speed of light"], correct: 2, explanation: "The ISS zooms at 17,500 mph - orbiting Earth every 90 minutes!" },
  ],
  "quantum-quest": [
    { question: "Light behaves as both a...", options: ["Solid and liquid", "Wave and particle", "Gas and plasma", "Sound and color"], correct: 1, explanation: "Wave-particle duality is one of quantum physics' biggest mysteries!" },
    { question: "An electron's position is...", options: ["Always exact", "Uncertain until measured", "Always the same", "Predictable"], correct: 1, explanation: "Heisenberg's uncertainty principle says we can't know both position and momentum!" },
    { question: "Quantum tunneling means particles can...", options: ["Grow bigger", "Pass through barriers", "Change color", "Stop moving"], correct: 1, explanation: "Particles can 'tunnel' through energy barriers they shouldn't be able to cross!" },
    { question: "What are quarks?", options: ["Stars", "Building blocks of protons", "Types of atoms", "Light waves"], correct: 1, explanation: "Quarks are the fundamental particles that make up protons and neutrons!" },
    { question: "Quantum entanglement links particles so that...", options: ["They merge", "Measuring one affects the other instantly", "They repel", "They disappear"], correct: 1, explanation: "Einstein called it 'spooky action at a distance'!" },
  ],
  "fossil-hunter": [
    { question: "Fossils form most commonly in...", options: ["Igneous rock", "Sedimentary rock", "Metamorphic rock", "Lava"], correct: 1, explanation: "Sedimentary rocks form in layers, perfect for trapping organisms!" },
    { question: "Carbon dating helps determine a fossil's...", options: ["Color", "Age", "Weight", "Species"], correct: 1, explanation: "Carbon-14 decay rate tells us how old organic remains are!" },
    { question: "The age of dinosaurs ended about...", options: ["1,000 years ago", "1 million years ago", "66 million years ago", "1 billion years ago"], correct: 2, explanation: "A massive asteroid impact 66 million years ago caused mass extinction!" },
    { question: "Amber can preserve...", options: ["Only rocks", "Insects perfectly", "Water", "Sounds"], correct: 1, explanation: "Tree resin hardens into amber, trapping insects in perfect detail!" },
    { question: "Index fossils help scientists...", options: ["Find gold", "Date rock layers", "Predict weather", "Make tools"], correct: 1, explanation: "Index fossils existed for short periods, so they mark specific time periods!" },
  ],
};

function getQuestionsForGame(gameId: string): Question[] {
  return GAME_QUESTIONS[gameId] || SECRET_QUESTIONS[gameId] || GAME_QUESTIONS["gravity-dash"];
}

export default function GamePlayer({ game, onBack, onComplete }: GamePlayerProps) {
  const [phase, setPhase] = useState<"intro" | "playing" | "result">("intro");
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const [combo, setCombo] = useState(0);
  const [stars, setStars] = useState<{x: number; y: number; id: number}[]>([]);
  const starIdRef = useRef(0);

  const questions = getQuestionsForGame(game.id);

  useEffect(() => {
    if (phase !== "playing" || showExplanation) return;
    if (timeLeft <= 0) {
      handleSelect(-1);
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, phase, showExplanation]);

  const spawnStars = useCallback((count: number) => {
    const newStars = Array.from({ length: count }, () => ({
      x: Math.random() * 80 + 10,
      y: Math.random() * 60 + 20,
      id: starIdRef.current++,
    }));
    setStars((prev) => [...prev, ...newStars]);
    setTimeout(() => {
      setStars((prev) => prev.filter((s) => !newStars.find((ns) => ns.id === s.id)));
    }, 1000);
  }, []);

  const handleSelect = useCallback((idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    setShowExplanation(true);

    const isCorrect = idx === questions[currentQ].correct;
    if (isCorrect) {
      const points = 20 + combo * 5 + timeLeft * 2;
      setScore((s) => s + points);
      setCombo((c) => c + 1);
      spawnStars(5);
    } else {
      setLives((l) => l - 1);
      setCombo(0);
    }

    setTimeout(() => {
      setShowExplanation(false);
      setSelected(null);
      setTimeLeft(15);

      if (!isCorrect && lives <= 1) {
        setPhase("result");
      } else if (currentQ + 1 >= questions.length) {
        setPhase("result");
      } else {
        setCurrentQ((q) => q + 1);
      }
    }, 2500);
  }, [selected, currentQ, questions, combo, timeLeft, lives, spawnStars]);

  if (phase === "intro") {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full"
        >
          <Card className={`p-8 text-center bg-gradient-to-br ${game.gradient} text-white border-0`}>
            <div className="absolute inset-0 bg-black/10 rounded-md" />
            <div className="relative">
              <h1 className="text-3xl font-black mb-2">{game.name}</h1>
              <p className="text-white/85 mb-6">{game.description}</p>

              <div className="flex justify-center gap-6 mb-6 text-sm font-semibold">
                <div className="flex items-center gap-1.5">
                  <Heart className="w-4 h-4" /> 3 Lives
                </div>
                <div className="flex items-center gap-1.5">
                  <Timer className="w-4 h-4" /> 15s per question
                </div>
                <div className="flex items-center gap-1.5">
                  <Star className="w-4 h-4" /> {questions.length} Questions
                </div>
              </div>

              <Button
                size="lg"
                variant="secondary"
                className="gap-2 font-bold bg-white text-gray-900 text-lg px-10"
                onClick={() => setPhase("playing")}
                data-testid="button-begin-game"
              >
                <Play className="w-5 h-5" /> BEGIN!
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (phase === "result") {
    const totalPossible = questions.length * 50;
    const percentage = Math.round((score / totalPossible) * 100);
    const starRating = percentage >= 90 ? 3 : percentage >= 60 ? 2 : percentage >= 30 ? 1 : 0;

    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full"
        >
          <Card className="p-8 text-center border-border">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
            >
              <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
            </motion.div>

            <h1 className="text-3xl font-black mb-1">
              {percentage >= 80 ? "Amazing!" : percentage >= 50 ? "Great Job!" : "Good Try!"}
            </h1>
            <p className="text-muted-foreground font-medium mb-6">
              You completed {game.name}!
            </p>

            <div className="flex justify-center gap-1 mb-6">
              {[1, 2, 3].map((s) => (
                <motion.div
                  key={s}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + s * 0.15 }}
                >
                  <Star
                    className={`w-10 h-10 ${s <= starRating ? "text-yellow-400 fill-yellow-400" : "text-muted"}`}
                  />
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div>
                <p className="text-2xl font-black text-purple-500 dark:text-purple-400">{score}</p>
                <p className="text-xs text-muted-foreground font-semibold">Score</p>
              </div>
              <div>
                <p className="text-2xl font-black text-blue-500 dark:text-blue-400">+{Math.floor(score / 10)}</p>
                <p className="text-xs text-muted-foreground font-semibold">XP Earned</p>
              </div>
              <div>
                <p className="text-2xl font-black text-emerald-500 dark:text-emerald-400">{percentage}%</p>
                <p className="text-xs text-muted-foreground font-semibold">Accuracy</p>
              </div>
            </div>

            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={onBack} className="gap-2 font-bold" data-testid="button-back-results">
                <ArrowLeft className="w-4 h-4" /> Back
              </Button>
              <Button
                onClick={() => onComplete(score)}
                className="gap-2 font-bold"
                data-testid="button-collect-rewards"
              >
                <Sparkles className="w-4 h-4" /> Collect Rewards
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  const q = questions[currentQ];

  return (
    <div className="min-h-screen max-w-3xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between gap-2 mb-6">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 font-semibold" data-testid="button-quit-game">
          <X className="w-4 h-4" /> Quit
        </Button>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            {[...Array(3)].map((_, i) => (
              <Heart
                key={i}
                className={`w-5 h-5 ${i < lives ? "text-red-500 fill-red-500" : "text-muted"}`}
              />
            ))}
          </div>
          <Badge variant="secondary" className="font-bold">
            <Zap className="w-3.5 h-3.5 mr-1" /> {score}
          </Badge>
          {combo > 1 && (
            <Badge variant="default" className="font-bold animate-pulse">
              {combo}x Combo!
            </Badge>
          )}
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <p className="text-xs font-semibold text-muted-foreground">
            Question {currentQ + 1} of {questions.length}
          </p>
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <Timer className={`w-4 h-4 ${timeLeft <= 5 ? "text-red-500" : "text-muted-foreground"}`} />
            <span className={timeLeft <= 5 ? "text-red-500" : ""}>{timeLeft}s</span>
          </div>
        </div>
        <Progress value={(currentQ / questions.length) * 100} className="h-2" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQ}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="p-6 mb-4 border-border">
            <h2 className="text-xl md:text-2xl font-bold text-center mb-2">
              {q.question}
            </h2>
            <p className="text-xs text-center text-muted-foreground font-medium">
              {game.scienceConcept}
            </p>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {q.options.map((opt, i) => {
              let borderClass = "border-border";
              let bgClass = "";
              if (selected !== null) {
                if (i === q.correct) {
                  borderClass = "border-emerald-500 dark:border-emerald-400";
                  bgClass = "bg-emerald-500/10 dark:bg-emerald-500/15";
                } else if (i === selected && i !== q.correct) {
                  borderClass = "border-red-500 dark:border-red-400";
                  bgClass = "bg-red-500/10 dark:bg-red-500/15";
                }
              }

              return (
                <Card
                  key={i}
                  className={`p-4 cursor-pointer border-2 ${borderClass} ${bgClass} ${selected === null ? "hover-elevate" : ""}`}
                  onClick={() => selected === null && handleSelect(i)}
                  data-testid={`button-answer-${i}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-md flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                      selected !== null && i === q.correct
                        ? "bg-emerald-500 text-white"
                        : selected === i && i !== q.correct
                        ? "bg-red-500 text-white"
                        : "bg-muted text-muted-foreground"
                    }`}>
                      {selected !== null && i === q.correct ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : selected === i && i !== q.correct ? (
                        <XCircle className="w-5 h-5" />
                      ) : (
                        String.fromCharCode(65 + i)
                      )}
                    </div>
                    <span className="font-semibold text-sm">{opt}</span>
                  </div>
                </Card>
              );
            })}
          </div>

          {showExplanation && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="p-4 mt-4 border-border bg-blue-500/5 dark:bg-blue-500/10 border-blue-500/20">
                <p className="text-sm font-semibold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-500" />
                  {q.explanation}
                </p>
              </Card>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      {stars.map((s) => (
        <motion.div
          key={s.id}
          className="fixed pointer-events-none z-50"
          style={{ left: `${s.x}%`, top: `${s.y}%` }}
          initial={{ opacity: 1, scale: 0 }}
          animate={{ opacity: 0, scale: 1.5, y: -40 }}
          transition={{ duration: 0.8 }}
        >
          <Star className="w-6 h-6 text-yellow-400 fill-yellow-400" />
        </motion.div>
      ))}
    </div>
  );
}
