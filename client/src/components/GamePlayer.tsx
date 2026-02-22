import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft, Star, Zap, Trophy, Heart, Timer, Play, RotateCcw,
  CheckCircle, XCircle, ArrowRight, Sparkles, X, Coins
} from "lucide-react";
import type { GameMode } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";

interface GamePlayerProps {
  game: GameMode;
  onBack: () => void;
  onComplete: (score: number, won: boolean) => void;
  yearLevel?: number;
}

export default function GamePlayer({ game, onBack, onComplete, yearLevel = 7 }: GamePlayerProps) {
  const [phase, setPhase] = useState<"intro" | "playing" | "result">("intro");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);

  const handleGameEnd = useCallback((finalScore: number) => {
    setScore(finalScore);
    setPhase("result");
    setGameOver(true);
  }, []);

  if (phase === "intro") {
    return (
      <div className="min-h-screen max-w-4xl mx-auto px-4 py-8">
        <Button variant="ghost" onClick={onBack} className="gap-2 mb-4 font-semibold" data-testid="button-back">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        <Card className={`p-8 bg-gradient-to-br ${game.gradient} text-white border-0`}>
          <Badge variant="secondary" className="mb-3 bg-white/20 text-white border-white/20 text-xs font-bold">
            {game.category}
          </Badge>
          <h1 className="text-3xl font-black mb-3">{game.name}</h1>
          <p className="text-white/90 mb-4">{game.description}</p>
          <div className="bg-white/10 rounded-lg p-4 mb-6">
            <h3 className="font-bold mb-2">How to Play:</h3>
            <p className="text-white/80 text-sm">{game.howToPlay}</p>
          </div>
          <Button
            size="lg"
            className="gap-2 font-bold bg-white text-gray-900 hover:bg-white/90"
            onClick={() => setPhase("playing")}
            data-testid="button-start-game"
          >
            <Play className="w-5 h-5" /> Start Game
          </Button>
        </Card>
      </div>
    );
  }

  if (phase === "result") {
    const won = score >= 100;
    return (
      <div className="min-h-screen max-w-4xl mx-auto px-4 py-8 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <Card className="p-8 max-w-md mx-auto border-border">
            {won ? (
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            ) : (
              <Star className="w-16 h-16 text-blue-500 mx-auto mb-4" />
            )}
            <h2 className="text-2xl font-black mb-2">{won ? "Awesome Job!" : "Good Try!"}</h2>
            <p className="text-4xl font-black text-purple-500 mb-4">{score} pts</p>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => { setPhase("intro"); setScore(0); setGameOver(false); }} variant="outline" className="gap-2 font-bold" data-testid="button-play-again">
                <RotateCcw className="w-4 h-4" /> Play Again
              </Button>
              <Button onClick={() => onComplete(score, won)} className="gap-2 font-bold" data-testid="button-finish">
                <ArrowRight className="w-4 h-4" /> Finish
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-4xl mx-auto px-4 py-4">
      <div className="flex items-center justify-between mb-3">
        <Button variant="ghost" size="sm" onClick={() => handleGameEnd(score)} data-testid="button-quit">
          <X className="w-4 h-4 mr-1" /> Quit
        </Button>
        <Badge className="font-black text-xl px-5 py-2 bg-purple-600 text-white border-0 gap-2 rounded-full" data-testid="score-overlay">
          <Star className="w-5 h-5 text-yellow-300" /> {score} pts
        </Badge>
      </div>

      <GameEngine
        gameType={game.gameType}
        gameId={game.id}
        onScore={(pts) => setScore((prev) => prev + pts)}
        onEnd={(finalScore) => handleGameEnd(finalScore)}
        score={score}
        yearLevel={yearLevel}
      />
    </div>
  );
}

interface GameEngineProps {
  gameType: string;
  gameId: string;
  onScore: (pts: number) => void;
  onEnd: (score: number) => void;
  score: number;
  yearLevel: number;
}

function GameEngine({ gameType, gameId, onScore, onEnd, score, yearLevel }: GameEngineProps) {
  switch (gameType) {
    case "runner": return <RunnerGame onScore={onScore} onEnd={onEnd} score={score} />;
    case "matching": return <MatchingGame onScore={onScore} onEnd={onEnd} score={score} />;
    case "pipe_puzzle": return <PipePuzzleGame onScore={onScore} onEnd={onEnd} score={score} />;
    case "mixing": return <MixingGame onScore={onScore} onEnd={onEnd} score={score} />;
    case "sorting": return <SortingGame onScore={onScore} onEnd={onEnd} score={score} />;
    case "speed_quiz": return <SpeedQuizGame gameId={gameId} onScore={onScore} onEnd={onEnd} score={score} yearLevel={yearLevel} />;
    case "clicker": return <ClickerGame onScore={onScore} onEnd={onEnd} score={score} />;
    case "launcher": return <LauncherGame onScore={onScore} onEnd={onEnd} score={score} />;
    case "slider_match": return <SliderMatchGame onScore={onScore} onEnd={onEnd} score={score} />;
    case "defense": return <DefenseGame onScore={onScore} onEnd={onEnd} score={score} />;
    case "space_builder": return <SpaceBuilderGame onScore={onScore} onEnd={onEnd} score={score} />;
    case "maze": return <MazeGame onScore={onScore} onEnd={onEnd} score={score} />;
    case "memory": return <MemoryGame onScore={onScore} onEnd={onEnd} score={score} />;
    default: return <RunnerGame onScore={onScore} onEnd={onEnd} score={score} />;
  }
}

interface MiniGameProps {
  onScore: (pts: number) => void;
  onEnd: (score: number) => void;
  score: number;
}

function RunnerGame({ onScore, onEnd, score }: MiniGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef({
    playerY: 200,
    playerVY: 0,
    gravity: 0.5,
    obstacles: [] as { x: number; y: number; w: number; h: number }[],
    stars: [] as { x: number; y: number; collected: boolean }[],
    frame: 0,
    speed: 3,
    alive: true,
    localScore: 0,
  });
  const [isJumping, setIsJumping] = useState(false);

  const jump = useCallback(() => {
    if (gameRef.current.alive) {
      gameRef.current.playerVY = -10;
      setIsJumping(true);
      setTimeout(() => setIsJumping(false), 300);
    }
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.key === "ArrowUp") {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [jump]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const g = gameRef.current;

    const animate = () => {
      if (!g.alive) return;

      g.frame++;

      if (g.frame % 60 === 0) {
        g.localScore += 5;
        onScore(5);
      }

      g.playerVY += g.gravity;
      g.playerY += g.playerVY;

      if (g.playerY > 340) { g.playerY = 340; g.playerVY = 0; }
      if (g.playerY < 0) { g.playerY = 0; g.playerVY = 0; }

      if (g.frame % 90 === 0) {
        const h = 30 + Math.random() * 60;
        g.obstacles.push({ x: 600, y: 370 - h, w: 25, h });
      }
      if (g.frame % 60 === 0) {
        g.stars.push({ x: 600, y: 50 + Math.random() * 250, collected: false });
      }

      g.obstacles = g.obstacles.filter((o) => o.x > -30);
      g.stars = g.stars.filter((s) => s.x > -20);

      for (const o of g.obstacles) o.x -= g.speed;
      for (const s of g.stars) s.x -= g.speed;

      for (const s of g.stars) {
        if (!s.collected && Math.abs(60 - s.x) < 25 && Math.abs(g.playerY - s.y) < 25) {
          s.collected = true;
          g.localScore += 10;
          onScore(10);
        }
      }

      for (const o of g.obstacles) {
        if (60 + 20 > o.x && 60 < o.x + o.w && g.playerY + 20 > o.y && g.playerY < o.y + o.h) {
          g.alive = false;
          onEnd(score + g.localScore);
          return;
        }
      }

      if (g.frame % 300 === 0) g.speed += 0.3;
      if (g.frame % 500 === 0) g.gravity = 0.3 + Math.random() * 0.5;

      ctx.clearRect(0, 0, 600, 400);

      const gradient = ctx.createLinearGradient(0, 0, 0, 400);
      gradient.addColorStop(0, "#1a1a3e");
      gradient.addColorStop(1, "#2d1b69");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 600, 400);

      ctx.fillStyle = "#4a3f8a";
      ctx.fillRect(0, 370, 600, 30);

      ctx.fillStyle = isJumping ? "#60ff60" : "#4ade80";
      ctx.beginPath();
      ctx.arc(60, g.playerY + 10, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(65, g.playerY + 6, 4, 0, Math.PI * 2);
      ctx.fill();

      for (const o of g.obstacles) {
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(o.x + 3, o.y + 3, o.w - 6, o.h - 6);
      }

      for (const s of g.stars) {
        if (!s.collected) {
          ctx.fillStyle = "#fbbf24";
          ctx.beginPath();
          ctx.arc(s.x, s.y, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fef3c7";
          ctx.beginPath();
          ctx.arc(s.x - 2, s.y - 2, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.fillStyle = "#a78bfa";
      ctx.font = "bold 12px Oxanium, sans-serif";
      ctx.fillText(`Gravity: ${g.gravity.toFixed(1)}`, 10, 20);
      ctx.fillText(`Speed: ${g.speed.toFixed(1)}`, 10, 36);

      requestAnimationFrame(animate);
    };
    const animId = requestAnimationFrame(animate);
    return () => {
      g.alive = false;
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-4">
      <canvas
        ref={canvasRef}
        width={600}
        height={400}
        className="rounded-xl border-2 border-purple-500/30 cursor-pointer w-full max-w-[600px]"
        onClick={jump}
        onTouchStart={jump}
        data-testid="game-canvas"
      />
      <p className="text-sm text-muted-foreground font-medium">Click / Tap / Space to jump! Dodge red blocks, collect stars!</p>
    </div>
  );
}

function MatchingGame({ onScore, onEnd, score }: MiniGameProps) {
  const pairs = [
    { base: "A", match: "T", color: "#ef4444" },
    { base: "T", match: "A", color: "#3b82f6" },
    { base: "G", match: "C", color: "#22c55e" },
    { base: "C", match: "G", color: "#f59e0b" },
  ];

  const [current, setCurrent] = useState(() => pairs[Math.floor(Math.random() * 4)]);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [localScore, setLocalScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const scoreRef = useRef(score);
  scoreRef.current = score;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          onEnd(scoreRef.current);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleChoice = (choice: string) => {
    if (choice === current.match) {
      const pts = 20 + combo * 5;
      setCombo((c) => c + 1);
      setLocalScore((s) => s + pts);
      onScore(pts);
      setFeedback("Correct!");
    } else {
      setCombo(0);
      setFeedback("Wrong!");
    }
    setCurrent(pairs[Math.floor(Math.random() * 4)]);
    setTimeout(() => setFeedback(null), 500);
  };

  return (
    <Card className="p-6 max-w-md mx-auto border-border">
      <div className="flex justify-between items-center mb-6">
        <Badge variant="secondary" className="font-bold">
          <Timer className="w-3 h-3 mr-1" /> {timeLeft}s
        </Badge>
        <Badge variant="outline" className="font-bold">
          Combo: {combo}x
        </Badge>
      </div>

      <div className="text-center mb-8">
        <p className="text-sm text-muted-foreground font-medium mb-2">Match the base pair for:</p>
        <motion.div
          key={current.base}
          initial={{ scale: 0.5 }}
          animate={{ scale: 1 }}
          className="w-24 h-24 rounded-full mx-auto flex items-center justify-center text-4xl font-black text-white"
          style={{ backgroundColor: current.color }}
        >
          {current.base}
        </motion.div>
        {feedback && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-2 font-bold ${feedback === "Correct!" ? "text-green-500" : "text-red-500"}`}
          >
            {feedback}
          </motion.p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {["A", "T", "G", "C"].map((base) => (
          <Button
            key={base}
            size="lg"
            variant="outline"
            className="text-2xl font-black h-16"
            onClick={() => handleChoice(base)}
            data-testid={`button-base-${base}`}
          >
            {base}
          </Button>
        ))}
      </div>
    </Card>
  );
}

function PipePuzzleGame({ onScore, onEnd, score }: MiniGameProps) {
  const SIZE = 4;
  const PIPE_TYPES = ["━", "┃", "┏", "┓", "┗", "┛"];

  const [grid, setGrid] = useState<number[][]>(() => {
    const g = Array.from({ length: SIZE }, () =>
      Array.from({ length: SIZE }, () => Math.floor(Math.random() * 6))
    );
    return g;
  });
  const [solved, setSolved] = useState(false);
  const [level, setLevel] = useState(1);
  const [timeLeft, setTimeLeft] = useState(45);
  const scoreRef = useRef(score);
  scoreRef.current = score;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timer); onEnd(scoreRef.current); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const rotateTile = (r: number, c: number) => {
    setGrid((prev) => {
      const next = prev.map((row) => [...row]);
      next[r][c] = (next[r][c] + 1) % 6;
      return next;
    });
  };

  const checkSolution = () => {
    const pts = 50;
    onScore(pts);
    setSolved(true);
    setTimeout(() => {
      setGrid(Array.from({ length: SIZE }, () =>
        Array.from({ length: SIZE }, () => Math.floor(Math.random() * 6))
      ));
      setSolved(false);
      setLevel((l) => l + 1);
    }, 1000);
  };

  return (
    <Card className="p-6 max-w-md mx-auto border-border">
      <div className="flex justify-between items-center mb-4">
        <Badge variant="secondary" className="font-bold">
          <Timer className="w-3 h-3 mr-1" /> {timeLeft}s
        </Badge>
        <Badge variant="outline" className="font-bold">Level {level}</Badge>
      </div>

      <p className="text-sm text-muted-foreground mb-4 text-center font-medium">
        Click tiles to rotate them. Connect the path from top-left to bottom-right!
      </p>

      <div className="grid gap-1 mx-auto" style={{ gridTemplateColumns: `repeat(${SIZE}, 1fr)`, maxWidth: 280 }}>
        {grid.map((row, r) =>
          row.map((tile, c) => (
            <motion.button
              key={`${r}-${c}`}
              whileTap={{ scale: 0.9 }}
              className={`w-16 h-16 rounded-lg border-2 flex items-center justify-center text-2xl font-bold transition-colors ${
                r === 0 && c === 0
                  ? "bg-green-500/20 border-green-500"
                  : r === SIZE - 1 && c === SIZE - 1
                  ? "bg-yellow-500/20 border-yellow-500"
                  : "bg-muted border-border hover:border-purple-500"
              }`}
              onClick={() => rotateTile(r, c)}
              data-testid={`tile-${r}-${c}`}
            >
              {PIPE_TYPES[tile]}
            </motion.button>
          ))
        )}
      </div>

      <Button onClick={checkSolution} className="w-full mt-4 font-bold" data-testid="button-check-circuit">
        <Zap className="w-4 h-4 mr-2" /> Check Circuit
      </Button>

      {solved && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center mt-3">
          <p className="text-green-500 font-bold">Circuit Complete! +50 pts</p>
        </motion.div>
      )}
    </Card>
  );
}

function MixingGame({ onScore, onEnd, score }: MiniGameProps) {
  const chemicals = [
    { name: "Red Acid", color: "#ef4444", value: 0 },
    { name: "Blue Base", color: "#3b82f6", value: 1 },
    { name: "Green Catalyst", color: "#22c55e", value: 2 },
    { name: "Yellow Solution", color: "#eab308", value: 3 },
  ];
  const targetCombos = [
    { recipe: [0, 1], name: "Purple Potion", result: "#8b5cf6" },
    { recipe: [1, 2], name: "Teal Elixir", result: "#14b8a6" },
    { recipe: [0, 3], name: "Orange Brew", result: "#f97316" },
    { recipe: [2, 3], name: "Lime Solution", result: "#84cc16" },
  ];

  const [target, setTarget] = useState(() => targetCombos[Math.floor(Math.random() * 4)]);
  const [beaker, setBeaker] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(40);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [round, setRound] = useState(1);
  const scoreRef = useRef(score);
  scoreRef.current = score;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timer); onEnd(scoreRef.current); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const addChemical = (idx: number) => {
    if (beaker.length >= 2) return;
    const newBeaker = [...beaker, idx];
    setBeaker(newBeaker);

    if (newBeaker.length === 2) {
      const sorted = [...newBeaker].sort();
      const targetSorted = [...target.recipe].sort();
      if (sorted[0] === targetSorted[0] && sorted[1] === targetSorted[1]) {
        onScore(25);
        setFeedback("Perfect mix!");
        setTimeout(() => {
          setTarget(targetCombos[Math.floor(Math.random() * 4)]);
          setBeaker([]);
          setFeedback(null);
          setRound((r) => r + 1);
        }, 800);
      } else {
        setFeedback("Wrong mix!");
        setTimeout(() => { setBeaker([]); setFeedback(null); }, 800);
      }
    }
  };

  return (
    <Card className="p-6 max-w-md mx-auto border-border">
      <div className="flex justify-between items-center mb-4">
        <Badge variant="secondary" className="font-bold"><Timer className="w-3 h-3 mr-1" /> {timeLeft}s</Badge>
        <Badge variant="outline" className="font-bold">Round {round}</Badge>
      </div>

      <div className="text-center mb-6">
        <p className="text-sm text-muted-foreground font-medium mb-2">Create:</p>
        <div className="w-20 h-20 rounded-full mx-auto flex items-center justify-center border-4 border-dashed border-muted-foreground/30" style={{ backgroundColor: target.result }}>
          <span className="text-white text-xs font-bold drop-shadow">{target.name}</span>
        </div>
      </div>

      <div className="flex justify-center gap-2 mb-6 h-24">
        <div className="w-20 h-24 rounded-b-xl border-2 border-muted-foreground/30 flex flex-col-reverse items-center relative overflow-hidden" style={{ backgroundColor: "#1a1a2e" }}>
          {beaker.map((c, i) => (
            <motion.div key={i} initial={{ y: -50 }} animate={{ y: 0 }} className="w-full h-10" style={{ backgroundColor: chemicals[c].color, opacity: 0.8 }} />
          ))}
        </div>
      </div>

      {feedback && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`text-center font-bold mb-3 ${feedback.includes("Perfect") ? "text-green-500" : "text-red-500"}`}>
          {feedback}
        </motion.p>
      )}

      <div className="grid grid-cols-2 gap-2">
        {chemicals.map((chem, i) => (
          <Button key={i} variant="outline" className="h-14 font-bold gap-2" onClick={() => addChemical(i)} disabled={beaker.length >= 2} data-testid={`button-chem-${i}`}>
            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: chem.color }} />
            {chem.name}
          </Button>
        ))}
      </div>

      <Button variant="ghost" className="w-full mt-2 text-sm" onClick={() => setBeaker([])} data-testid="button-clear-beaker">
        Clear Beaker
      </Button>
    </Card>
  );
}

function SortingGame({ onScore, onEnd, score }: MiniGameProps) {
  const allEvents = [
    { text: "Archimedes discovers buoyancy", year: -250 },
    { text: "Galileo uses telescope", year: 1609 },
    { text: "Newton publishes laws of motion", year: 1687 },
    { text: "Ben Franklin's kite experiment", year: 1752 },
    { text: "Darwin publishes Origin of Species", year: 1859 },
    { text: "Marie Curie discovers radium", year: 1898 },
    { text: "Einstein publishes E=mc²", year: 1905 },
    { text: "First Moon landing", year: 1969 },
    { text: "World Wide Web invented", year: 1989 },
    { text: "Human genome mapped", year: 2003 },
  ];

  const [events, setEvents] = useState<typeof allEvents>([]);
  const [timeLeft, setTimeLeft] = useState(45);
  const [round, setRound] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const scoreRef = useRef(score);
  scoreRef.current = score;

  useEffect(() => {
    loadRound();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timer); onEnd(scoreRef.current); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const loadRound = () => {
    const shuffled = [...allEvents].sort(() => Math.random() - 0.5).slice(0, 5);
    const randomized = [...shuffled].sort(() => Math.random() - 0.5);
    setEvents(randomized);
  };

  const moveItem = (fromIdx: number, toIdx: number) => {
    const newEvents = [...events];
    const [item] = newEvents.splice(fromIdx, 1);
    newEvents.splice(toIdx, 0, item);
    setEvents(newEvents);
  };

  const checkOrder = () => {
    let correct = 0;
    for (let i = 0; i < events.length - 1; i++) {
      if (events[i].year <= events[i + 1].year) correct++;
    }
    const pts = correct * 30;
    onScore(pts);
    if (correct === events.length - 1) {
      setFeedback("Perfect order!");
    } else {
      setFeedback(`${correct}/${events.length - 1} correct`);
    }
    setTimeout(() => {
      loadRound();
      setFeedback(null);
      setRound((r) => r + 1);
    }, 1500);
  };

  return (
    <Card className="p-6 max-w-md mx-auto border-border">
      <div className="flex justify-between items-center mb-4">
        <Badge variant="secondary" className="font-bold"><Timer className="w-3 h-3 mr-1" /> {timeLeft}s</Badge>
        <Badge variant="outline" className="font-bold">Round {round}</Badge>
      </div>
      <p className="text-sm text-muted-foreground mb-4 text-center font-medium">Sort these events from earliest to latest! Use the arrows.</p>

      <div className="space-y-2 mb-4">
        {events.map((event, i) => (
          <motion.div key={event.text} layout className="flex items-center gap-2 bg-muted rounded-lg p-3">
            <div className="flex flex-col">
              <button className="text-xs hover:text-purple-500" onClick={() => i > 0 && moveItem(i, i - 1)} disabled={i === 0}>▲</button>
              <button className="text-xs hover:text-purple-500" onClick={() => i < events.length - 1 && moveItem(i, i + 1)} disabled={i === events.length - 1}>▼</button>
            </div>
            <span className="text-sm font-medium flex-1">{event.text}</span>
            <Badge variant="outline" className="text-xs shrink-0">{i + 1}</Badge>
          </motion.div>
        ))}
      </div>

      {feedback && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`text-center font-bold mb-3 ${feedback.includes("Perfect") ? "text-green-500" : "text-yellow-500"}`}>
          {feedback}
        </motion.p>
      )}

      <Button onClick={checkOrder} className="w-full font-bold" data-testid="button-check-order">
        Check Order
      </Button>
    </Card>
  );
}

function SpeedQuizGame({ gameId, onScore, onEnd, score, yearLevel = 7 }: MiniGameProps & { gameId: string; yearLevel?: number }) {
  const questionsByYear: Record<number, { q: string; a: string; opts: string[] }[]> = {
    5: [
      { q: "What planet do we live on?", a: "Earth", opts: ["Mars", "Earth", "Venus", "Jupiter"] },
      { q: "What gas do plants breathe in?", a: "Carbon dioxide", opts: ["Oxygen", "Carbon dioxide", "Nitrogen", "Helium"] },
      { q: "How many legs does a spider have?", a: "8", opts: ["6", "8", "10", "4"] },
      { q: "What is H2O?", a: "Water", opts: ["Air", "Water", "Salt", "Sugar"] },
      { q: "Which planet is closest to the Sun?", a: "Mercury", opts: ["Venus", "Mercury", "Earth", "Mars"] },
      { q: "What force keeps us on the ground?", a: "Gravity", opts: ["Magnetism", "Gravity", "Friction", "Wind"] },
      { q: "What do plants need to grow?", a: "Sunlight", opts: ["Darkness", "Sunlight", "Ice", "Metal"] },
      { q: "Which state of matter is ice?", a: "Solid", opts: ["Liquid", "Solid", "Gas", "Plasma"] },
      { q: "What organ pumps blood?", a: "Heart", opts: ["Brain", "Heart", "Lungs", "Stomach"] },
      { q: "How many planets are in our solar system?", a: "8", opts: ["7", "8", "9", "10"] },
    ],
    6: [
      { q: "What is the boiling point of water?", a: "100°C", opts: ["50°C", "100°C", "200°C", "0°C"] },
      { q: "What gas do we breathe out?", a: "Carbon dioxide", opts: ["Oxygen", "Carbon dioxide", "Nitrogen", "Hydrogen"] },
      { q: "Which organ controls your body?", a: "Brain", opts: ["Heart", "Brain", "Liver", "Lungs"] },
      { q: "What type of rock forms from lava?", a: "Igneous", opts: ["Sedimentary", "Igneous", "Metamorphic", "Limestone"] },
      { q: "What is the largest organ in the body?", a: "Skin", opts: ["Brain", "Skin", "Liver", "Heart"] },
      { q: "What is the chemical symbol for oxygen?", a: "O", opts: ["Ox", "O", "O2", "Og"] },
      { q: "Sound travels fastest through which material?", a: "Solids", opts: ["Air", "Solids", "Liquids", "Vacuum"] },
      { q: "What gives plants their green colour?", a: "Chlorophyll", opts: ["Cellulose", "Chlorophyll", "Carbon", "Calcium"] },
      { q: "What is the freezing point of water?", a: "0°C", opts: ["-10°C", "0°C", "10°C", "32°C"] },
      { q: "Which planet is known as the Red Planet?", a: "Mars", opts: ["Venus", "Mars", "Jupiter", "Saturn"] },
    ],
    7: [
      { q: "Symbol 'Fe' is which element?", a: "Iron", opts: ["Iron", "Fluorine", "Fermium", "Francium"] },
      { q: "Symbol 'Au' is which element?", a: "Gold", opts: ["Gold", "Silver", "Aluminum", "Argon"] },
      { q: "Symbol 'Na' is which element?", a: "Sodium", opts: ["Nitrogen", "Sodium", "Neon", "Nickel"] },
      { q: "Symbol 'Hg' is which element?", a: "Mercury", opts: ["Mercury", "Helium", "Hydrogen", "Hafnium"] },
      { q: "Atomic number 1 is?", a: "Hydrogen", opts: ["Helium", "Hydrogen", "Lithium", "Boron"] },
      { q: "Symbol 'K' is which element?", a: "Potassium", opts: ["Krypton", "Potassium", "Calcium", "Carbon"] },
      { q: "Which is a noble gas?", a: "Neon", opts: ["Nitrogen", "Neon", "Sodium", "Nickel"] },
      { q: "Lightest element?", a: "Hydrogen", opts: ["Helium", "Hydrogen", "Lithium", "Carbon"] },
      { q: "What is photosynthesis?", a: "Plants making food from sunlight", opts: ["Plants making food from sunlight", "Animals breathing", "Rocks forming", "Water evaporating"] },
      { q: "What particle has a negative charge?", a: "Electron", opts: ["Proton", "Electron", "Neutron", "Photon"] },
    ],
    8: [
      { q: "What is the pH of a neutral solution?", a: "7", opts: ["0", "7", "14", "1"] },
      { q: "What is the powerhouse of the cell?", a: "Mitochondria", opts: ["Nucleus", "Mitochondria", "Ribosome", "Golgi body"] },
      { q: "What is Newton's first law about?", a: "Inertia", opts: ["Gravity", "Inertia", "Acceleration", "Magnetism"] },
      { q: "What is an isotope?", a: "Same element, different neutrons", opts: ["Same element, different neutrons", "Different element", "A type of molecule", "A charged atom"] },
      { q: "What type of wave is sound?", a: "Longitudinal", opts: ["Transverse", "Longitudinal", "Electromagnetic", "Standing"] },
      { q: "What is the formula for speed?", a: "Distance ÷ Time", opts: ["Force × Mass", "Distance ÷ Time", "Mass × Acceleration", "Energy ÷ Power"] },
      { q: "What bonds share electrons?", a: "Covalent", opts: ["Ionic", "Covalent", "Metallic", "Hydrogen"] },
      { q: "DNA stands for?", a: "Deoxyribonucleic acid", opts: ["Deoxyribonucleic acid", "Dynamic nuclear acid", "Dual nitrogen acid", "Direct nucleic acid"] },
      { q: "What is the unit of force?", a: "Newton", opts: ["Joule", "Newton", "Watt", "Pascal"] },
      { q: "Which gas makes up most of our atmosphere?", a: "Nitrogen", opts: ["Oxygen", "Nitrogen", "Carbon dioxide", "Argon"] },
    ],
    9: [
      { q: "What is Avogadro's number?", a: "6.022 × 10²³", opts: ["3.14 × 10⁸", "6.022 × 10²³", "9.81 × 10²", "1.602 × 10⁻¹⁹"] },
      { q: "What is the formula for kinetic energy?", a: "½mv²", opts: ["mgh", "½mv²", "F=ma", "P=IV"] },
      { q: "What organelle does photosynthesis?", a: "Chloroplast", opts: ["Mitochondria", "Chloroplast", "Nucleus", "Ribosome"] },
      { q: "What is an exothermic reaction?", a: "Releases heat", opts: ["Absorbs heat", "Releases heat", "No heat change", "Creates light only"] },
      { q: "What is the unit of electrical resistance?", a: "Ohm", opts: ["Volt", "Ohm", "Ampere", "Watt"] },
      { q: "What is the process of cell division called?", a: "Mitosis", opts: ["Meiosis", "Mitosis", "Osmosis", "Diffusion"] },
      { q: "E = mc² was proposed by?", a: "Einstein", opts: ["Newton", "Einstein", "Bohr", "Curie"] },
      { q: "What is the charge of a proton?", a: "Positive", opts: ["Negative", "Positive", "Neutral", "Variable"] },
      { q: "What is the molar mass of water?", a: "18 g/mol", opts: ["16 g/mol", "18 g/mol", "20 g/mol", "2 g/mol"] },
      { q: "Ohm's law states V = ?", a: "IR", opts: ["IR", "mc²", "Fd", "½mv²"] },
    ],
  };

  const yr = yearLevel || 7;
  const elementQuestions = (questionsByYear[yr] || questionsByYear[7]);

  const [questions] = useState(elementQuestions.sort(() => Math.random() - 0.5));
  const [current, setCurrent] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [combo, setCombo] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const scoreRef = useRef(score);
  scoreRef.current = score;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 0) { clearInterval(timer); onEnd(scoreRef.current); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const answer = (choice: string) => {
    if (current >= questions.length) { onEnd(scoreRef.current); return; }
    const q = questions[current];
    if (choice === q.a) {
      const pts = 15 + combo * 5;
      onScore(pts);
      setCombo((c) => c + 1);
      setTimeLeft((t) => Math.min(t + 3, 60));
      setFeedback("Correct! +3s");
    } else {
      setCombo(0);
      setTimeLeft((t) => Math.max(t - 3, 0));
      setFeedback("Wrong! -3s");
    }
    setTimeout(() => setFeedback(null), 500);
    if (current + 1 >= questions.length) {
      setTimeout(() => onEnd(scoreRef.current), 600);
    } else {
      setCurrent((c) => c + 1);
    }
  };

  if (current >= questions.length) return null;
  const q = questions[current];

  return (
    <Card className="p-6 max-w-md mx-auto border-border">
      <div className="flex justify-between items-center mb-4">
        <Badge variant={timeLeft < 10 ? "destructive" : "secondary"} className="font-bold">
          <Timer className="w-3 h-3 mr-1" /> {timeLeft}s
        </Badge>
        <Badge variant="outline" className="font-bold">Combo: {combo}x</Badge>
      </div>

      <div className="text-center mb-6">
        <p className="text-sm text-muted-foreground mb-2">{current + 1}/{questions.length}</p>
        <h3 className="text-lg font-bold">{q.q}</h3>
      </div>

      {feedback && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`text-center font-bold mb-3 ${feedback.includes("Correct") ? "text-green-500" : "text-red-500"}`}>
          {feedback}
        </motion.p>
      )}

      <div className="grid grid-cols-2 gap-2">
        {q.opts.map((opt) => (
          <Button key={opt} variant="outline" className="h-14 font-bold text-sm" onClick={() => answer(opt)} data-testid={`button-answer-${opt}`}>
            {opt}
          </Button>
        ))}
      </div>
    </Card>
  );
}

function ClickerGame({ onScore, onEnd, score }: MiniGameProps) {
  const [organisms, setOrganisms] = useState<{ id: number; type: string; x: number; y: number; emoji: string }[]>([]);
  const [balance, setBalance] = useState(50);
  const [timeLeft, setTimeLeft] = useState(35);
  const nextId = useRef(0);
  const scoreRef = useRef(score);
  scoreRef.current = score;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timer); onEnd(scoreRef.current); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const producers = organisms.filter((o) => o.type === "producer").length;
      const consumers = organisms.filter((o) => o.type === "consumer").length;
      const decomposers = organisms.filter((o) => o.type === "decomposer").length;

      let newBalance = 50;
      if (producers > 0) newBalance += producers * 10;
      if (consumers > 0) newBalance -= consumers * 15;
      if (decomposers > 0) newBalance += decomposers * 5;
      newBalance = Math.max(0, Math.min(100, newBalance));

      if (newBalance >= 40 && newBalance <= 70 && organisms.length > 0) {
        onScore(5);
      }
      setBalance(newBalance);
    }, 2000);
    return () => clearInterval(interval);
  }, [organisms]);

  const addOrganism = (type: string, emoji: string) => {
    setOrganisms((prev) => [
      ...prev,
      { id: nextId.current++, type, x: 50 + Math.random() * 200, y: 30 + Math.random() * 180, emoji },
    ]);
  };

  return (
    <Card className="p-6 max-w-md mx-auto border-border">
      <div className="flex justify-between items-center mb-4">
        <Badge variant="secondary" className="font-bold"><Timer className="w-3 h-3 mr-1" /> {timeLeft}s</Badge>
        <Badge variant={balance >= 40 && balance <= 70 ? "default" : "destructive"} className="font-bold">
          Balance: {balance}%
        </Badge>
      </div>

      <div className="relative w-full h-60 rounded-xl bg-gradient-to-b from-sky-200 to-green-300 dark:from-sky-900 dark:to-green-900 mb-4 overflow-hidden">
        {organisms.map((o) => (
          <motion.div
            key={o.id}
            initial={{ scale: 0 }}
            animate={{ scale: 1, x: [0, Math.random() * 10 - 5, 0], y: [0, Math.random() * 10 - 5, 0] }}
            transition={{ x: { repeat: Infinity, duration: 2 }, y: { repeat: Infinity, duration: 3 } }}
            className="absolute text-2xl cursor-pointer"
            style={{ left: o.x, top: o.y }}
            onClick={() => setOrganisms((prev) => prev.filter((p) => p.id !== o.id))}
          >
            {o.emoji}
          </motion.div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground text-center mb-3 font-medium">
        {balance >= 40 && balance <= 70 ? "Ecosystem balanced! Earning points!" : "Ecosystem unbalanced! Add more organisms!"}
      </p>

      <div className="grid grid-cols-3 gap-2">
        <Button variant="outline" className="font-bold text-sm" onClick={() => addOrganism("producer", "🌿")} data-testid="button-add-plant">
          🌿 Plant
        </Button>
        <Button variant="outline" className="font-bold text-sm" onClick={() => addOrganism("consumer", "🐰")} data-testid="button-add-animal">
          🐰 Animal
        </Button>
        <Button variant="outline" className="font-bold text-sm" onClick={() => addOrganism("decomposer", "🍄")} data-testid="button-add-decomposer">
          🍄 Fungi
        </Button>
      </div>
    </Card>
  );
}

function LauncherGame({ onScore, onEnd, score }: MiniGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [angle, setAngle] = useState(45);
  const [power, setPower] = useState(50);
  const [shots, setShots] = useState(5);
  const [targets, setTargets] = useState<{ x: number; y: number; hit: boolean }[]>([]);
  const [projectile, setProjectile] = useState<{ x: number; y: number; vx: number; vy: number } | null>(null);
  const [round, setRound] = useState(1);
  const [bonusMsg, setBonusMsg] = useState("");
  const animRef = useRef<number>();
  const scoreRef = useRef(score);
  const endedRef = useRef(false);
  const roundClearedRef = useRef(false);
  const endTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  scoreRef.current = score;

  useEffect(() => {
    spawnTargets(1);
  }, []);

  const spawnTargets = (r: number) => {
    const count = Math.min(3 + Math.floor((r - 1) / 2), 6);
    const newTargets = [];
    for (let i = 0; i < count; i++) {
      const x = 150 + Math.random() * 400;
      const y = 200 + Math.random() * 130;
      newTargets.push({ x, y, hit: false });
    }
    setTargets(newTargets);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const draw = () => {
      ctx.clearRect(0, 0, 600, 400);

      const bg = ctx.createLinearGradient(0, 0, 0, 400);
      bg.addColorStop(0, "#87ceeb");
      bg.addColorStop(1, "#90ee90");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 600, 400);

      ctx.fillStyle = "#654321";
      ctx.fillRect(0, 350, 600, 50);

      ctx.save();
      ctx.translate(50, 340);
      ctx.rotate(-angle * Math.PI / 180);
      ctx.fillStyle = "#333";
      ctx.fillRect(0, -5, 40, 10);
      ctx.restore();
      ctx.fillStyle = "#555";
      ctx.beginPath();
      ctx.arc(50, 340, 15, 0, Math.PI * 2);
      ctx.fill();

      for (const t of targets) {
        if (!t.hit) {
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.arc(t.x, t.y, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(t.x, t.y, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.arc(t.x, t.y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (projectile) {
        ctx.fillStyle = "#333";
        ctx.beginPath();
        ctx.arc(projectile.x, projectile.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      animRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [angle, targets, projectile]);

  useEffect(() => {
    if (!projectile) return;
    const interval = setInterval(() => {
      setProjectile((p) => {
        if (!p) return null;
        const nx = p.x + p.vx;
        const ny = p.y + p.vy;
        const nvy = p.vy + 0.3;

        if (ny > 360 || nx > 620) {
          clearInterval(interval);
          return null;
        }

        for (const t of targets) {
          if (!t.hit && Math.hypot(nx - t.x, ny - t.y) < 20) {
            t.hit = true;
            onScore(30);
            setTargets([...targets]);
          }
        }

        return { x: nx, y: ny, vx: p.vx, vy: nvy };
      });
    }, 16);
    return () => clearInterval(interval);
  }, [projectile]);

  const allTargetsHit = targets.length > 0 && targets.every((t) => t.hit);

  useEffect(() => {
    if (allTargetsHit && !endedRef.current) {
      roundClearedRef.current = true;
      if (endTimeoutRef.current) clearTimeout(endTimeoutRef.current);
      const bonus = shots * 15;
      if (bonus > 0) {
        onScore(bonus);
        setBonusMsg(`Round ${round} clear! +${bonus} bonus for ${shots} extra shot${shots > 1 ? "s" : ""}!`);
      } else {
        setBonusMsg(`Round ${round} clear!`);
      }
      setTimeout(() => {
        const nextRound = round + 1;
        setRound(nextRound);
        spawnTargets(nextRound);
        setShots(5);
        setProjectile(null);
        roundClearedRef.current = false;
        setTimeout(() => setBonusMsg(""), 1500);
      }, 1200);
    }
  }, [allTargetsHit]);

  const launch = () => {
    if (shots <= 0 || allTargetsHit || endedRef.current) {
      if (!endedRef.current && shots <= 0 && !roundClearedRef.current) { endedRef.current = true; onEnd(scoreRef.current); }
      return;
    }
    const rad = angle * Math.PI / 180;
    const speed = power / 8;
    setProjectile({ x: 50, y: 340, vx: Math.cos(rad) * speed, vy: -Math.sin(rad) * speed });
    setShots((s) => {
      const newS = s - 1;
      if (newS <= 0) {
        endTimeoutRef.current = setTimeout(() => {
          if (!endedRef.current && !roundClearedRef.current) {
            endedRef.current = true;
            onEnd(scoreRef.current);
          }
        }, 2000);
      }
      return newS;
    });
  };

  return (
    <div className="max-w-[600px] mx-auto">
      <div className="flex justify-between items-center mb-3">
        <Badge variant="secondary" className="font-bold">Shots: {shots}</Badge>
        <Badge className="font-bold bg-purple-600 text-white border-0">Round {round}</Badge>
        <Badge variant="outline" className="font-bold">
          Targets: {targets.filter((t) => t.hit).length}/{targets.length}
        </Badge>
      </div>
      {bonusMsg && (
        <div className="text-center mb-3 p-2 rounded-lg bg-green-500/20 border border-green-500/30">
          <p className="text-green-600 dark:text-green-400 font-black text-lg">
            {bonusMsg}
          </p>
        </div>
      )}
      <canvas ref={canvasRef} width={600} height={400} className="rounded-xl border-2 border-border w-full" data-testid="launcher-canvas" />
      <div className="grid grid-cols-2 gap-4 mt-4">
        <div>
          <p className="text-sm font-bold mb-1">Angle: {angle}°</p>
          <input type="range" min={10} max={80} value={angle} onChange={(e) => setAngle(+e.target.value)} className="w-full" data-testid="slider-angle" />
        </div>
        <div>
          <p className="text-sm font-bold mb-1">Power: {power}%</p>
          <input type="range" min={10} max={100} value={power} onChange={(e) => setPower(+e.target.value)} className="w-full" data-testid="slider-power" />
        </div>
      </div>
      <Button onClick={launch} className="w-full mt-3 font-bold" disabled={shots <= 0 || allTargetsHit} data-testid="button-launch">
        Launch!
      </Button>
    </div>
  );
}

function SliderMatchGame({ onScore, onEnd, score }: MiniGameProps) {
  const weatherTypes = [
    { name: "Sunny", temp: 85, humidity: 20, pressure: 75, emoji: "☀️" },
    { name: "Rainy", temp: 55, humidity: 90, pressure: 30, emoji: "🌧️" },
    { name: "Snowy", temp: 20, humidity: 70, pressure: 45, emoji: "❄️" },
    { name: "Stormy", temp: 65, humidity: 95, pressure: 15, emoji: "⛈️" },
    { name: "Foggy", temp: 45, humidity: 85, pressure: 50, emoji: "🌫️" },
    { name: "Windy", temp: 60, humidity: 40, pressure: 25, emoji: "💨" },
  ];

  const [target, setTarget] = useState(() => weatherTypes[Math.floor(Math.random() * weatherTypes.length)]);
  const [temp, setTemp] = useState(50);
  const [humidity, setHumidity] = useState(50);
  const [pressure, setPressure] = useState(50);
  const [timeLeft, setTimeLeft] = useState(40);
  const [round, setRound] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);
  const scoreRef = useRef(score);
  scoreRef.current = score;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timer); onEnd(scoreRef.current); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const checkMatch = () => {
    const tDiff = Math.abs(temp - target.temp);
    const hDiff = Math.abs(humidity - target.humidity);
    const pDiff = Math.abs(pressure - target.pressure);
    const totalDiff = tDiff + hDiff + pDiff;

    let pts = 0;
    if (totalDiff < 30) { pts = 50; setFeedback("Perfect match!"); }
    else if (totalDiff < 60) { pts = 30; setFeedback("Close!"); }
    else if (totalDiff < 100) { pts = 15; setFeedback("Almost there!"); }
    else { pts = 5; setFeedback("Keep trying!"); }

    onScore(pts);
    setTimeout(() => {
      setTarget(weatherTypes[Math.floor(Math.random() * weatherTypes.length)]);
      setFeedback(null);
      setRound((r) => r + 1);
    }, 1000);
  };

  return (
    <Card className="p-6 max-w-md mx-auto border-border">
      <div className="flex justify-between items-center mb-4">
        <Badge variant="secondary" className="font-bold"><Timer className="w-3 h-3 mr-1" /> {timeLeft}s</Badge>
        <Badge variant="outline" className="font-bold">Round {round}</Badge>
      </div>

      <div className="text-center mb-6">
        <p className="text-sm text-muted-foreground mb-2 font-medium">Create this weather:</p>
        <div className="text-5xl mb-2">{target.emoji}</div>
        <h3 className="text-xl font-bold">{target.name}</h3>
      </div>

      <div className="space-y-4 mb-6">
        <div>
          <div className="flex justify-between text-sm font-bold mb-1">
            <span>🌡️ Temperature</span><span>{temp}°F</span>
          </div>
          <input type="range" min={0} max={100} value={temp} onChange={(e) => setTemp(+e.target.value)} className="w-full" data-testid="slider-temp" />
        </div>
        <div>
          <div className="flex justify-between text-sm font-bold mb-1">
            <span>💧 Humidity</span><span>{humidity}%</span>
          </div>
          <input type="range" min={0} max={100} value={humidity} onChange={(e) => setHumidity(+e.target.value)} className="w-full" data-testid="slider-humidity" />
        </div>
        <div>
          <div className="flex justify-between text-sm font-bold mb-1">
            <span>🎈 Pressure</span><span>{pressure}%</span>
          </div>
          <input type="range" min={0} max={100} value={pressure} onChange={(e) => setPressure(+e.target.value)} className="w-full" data-testid="slider-pressure" />
        </div>
      </div>

      {feedback && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`text-center font-bold mb-3 ${feedback.includes("Perfect") ? "text-green-500" : "text-yellow-500"}`}>
          {feedback}
        </motion.p>
      )}

      <Button onClick={checkMatch} className="w-full font-bold" data-testid="button-check-weather">
        Create Weather!
      </Button>
    </Card>
  );
}

function DefenseGame({ onScore, onEnd, score }: MiniGameProps) {
  const [germs, setGerms] = useState<{ id: number; x: number; y: number; speed: number; type: string }[]>([]);
  const [health, setHealth] = useState(100);
  const [timeLeft, setTimeLeft] = useState(30);
  const [wave, setWave] = useState(1);
  const nextId = useRef(0);
  const scoreRef = useRef(score);
  scoreRef.current = score;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timer); onEnd(scoreRef.current); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const spawner = setInterval(() => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 160;
      setGerms((prev) => [
        ...prev,
        {
          id: nextId.current++,
          x: 150 + Math.cos(angle) * dist,
          y: 130 + Math.sin(angle) * dist,
          speed: 0.5 + wave * 0.15,
          type: ["🦠", "🧫", "🦠", "🧬"][Math.floor(Math.random() * 4)],
        },
      ]);
    }, 1500 - wave * 100);
    return () => clearInterval(spawner);
  }, [wave]);

  useEffect(() => {
    const mover = setInterval(() => {
      setGerms((prev) => {
        const updated = prev.map((g) => {
          const dx = 150 - g.x;
          const dy = 130 - g.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 20) return null;
          return {
            ...g,
            x: g.x + (dx / dist) * g.speed * 2,
            y: g.y + (dy / dist) * g.speed * 2,
          };
        });

        const reached = updated.filter((g) => g === null).length;
        if (reached > 0) {
          setHealth((h) => {
            const newH = h - reached * 10;
            if (newH <= 0) { onEnd(scoreRef.current); return 0; }
            return newH;
          });
        }

        return updated.filter((g) => g !== null) as typeof prev;
      });
    }, 50);
    return () => clearInterval(mover);
  }, []);

  const killGerm = (id: number) => {
    setGerms((prev) => prev.filter((g) => g.id !== id));
    onScore(10);
  };

  return (
    <Card className="p-4 max-w-md mx-auto border-border">
      <div className="flex justify-between items-center mb-3">
        <Badge variant="secondary" className="font-bold"><Timer className="w-3 h-3 mr-1" /> {timeLeft}s</Badge>
        <Badge variant={health < 30 ? "destructive" : "default"} className="font-bold">
          <Heart className="w-3 h-3 mr-1" /> {health}%
        </Badge>
      </div>

      <div className="relative w-[300px] h-[260px] mx-auto rounded-xl bg-gradient-to-br from-pink-100 to-red-100 dark:from-pink-950 dark:to-red-950 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-red-200 dark:bg-red-900 border-2 border-red-400 flex items-center justify-center text-lg">
          🫀
        </div>

        {germs.map((g) => (
          <motion.button
            key={g.id}
            className="absolute text-xl cursor-pointer hover:scale-125 transition-transform"
            style={{ left: g.x - 10, top: g.y - 10 }}
            onClick={() => killGerm(g.id)}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            data-testid={`germ-${g.id}`}
          >
            {g.type}
          </motion.button>
        ))}
      </div>

      <p className="text-xs text-muted-foreground text-center mt-3 font-medium">
        Click the germs before they reach the cell!
      </p>
    </Card>
  );
}

function SpaceBuilderGame({ onScore, onEnd, score }: MiniGameProps) {
  const MODULES = [
    { id: "power", emoji: "⚡", name: "Power Core", color: "#eab308" },
    { id: "life", emoji: "🫁", name: "Life Support", color: "#22c55e" },
    { id: "lab", emoji: "🔬", name: "Science Lab", color: "#3b82f6" },
    { id: "dock", emoji: "🚀", name: "Docking Bay", color: "#8b5cf6" },
    { id: "comm", emoji: "📡", name: "Comms Array", color: "#ef4444" },
    { id: "shield", emoji: "🛡️", name: "Shield Gen", color: "#06b6d4" },
  ];

  const SIZE = 4;
  const generateBlueprint = (level: number) => {
    const count = Math.min(3 + level, SIZE * SIZE);
    const positions: { x: number; y: number; moduleId: string }[] = [];
    const used = new Set<string>();
    for (let i = 0; i < count; i++) {
      let x: number, y: number;
      do {
        x = Math.floor(Math.random() * SIZE);
        y = Math.floor(Math.random() * SIZE);
      } while (used.has(`${x},${y}`));
      used.add(`${x},${y}`);
      positions.push({ x, y, moduleId: MODULES[i % MODULES.length].id });
    }
    return positions;
  };

  const [blueprint, setBlueprint] = useState(() => generateBlueprint(1));
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [selectedModule, setSelectedModule] = useState<string | null>(null);
  const [level, setLevel] = useState(1);
  const [timeLeft, setTimeLeft] = useState(45);
  const [feedback, setFeedback] = useState<string | null>(null);
  const scoreRef = useRef(score);
  scoreRef.current = score;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timer); onEnd(scoreRef.current); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const placeModule = (x: number, y: number) => {
    if (!selectedModule) return;
    const key = `${x},${y}`;
    const target = blueprint.find((b) => b.x === x && b.y === y);
    if (!target) {
      setFeedback("No module needed here!");
      setTimeout(() => setFeedback(null), 800);
      return;
    }
    if (placed[key]) return;

    const newPlaced = { ...placed, [key]: selectedModule };
    setPlaced(newPlaced);

    if (target.moduleId === selectedModule) {
      onScore(30);
      setFeedback("Correct placement! +30");
    } else {
      setFeedback("Wrong module type!");
    }
    setTimeout(() => setFeedback(null), 800);

    const correctCount = blueprint.filter((b) => newPlaced[`${b.x},${b.y}`] === b.moduleId).length;
    if (Object.keys(newPlaced).length >= blueprint.length) {
      const bonus = correctCount === blueprint.length ? 50 : 0;
      if (bonus > 0) {
        onScore(bonus);
        setFeedback("Perfect build! +50 bonus!");
      }
      setTimeout(() => {
        const nextLevel = level + 1;
        setLevel(nextLevel);
        setBlueprint(generateBlueprint(nextLevel));
        setPlaced({});
        setSelectedModule(null);
        setFeedback(null);
      }, 1200);
    }
  };

  return (
    <Card className="p-6 max-w-md mx-auto border-border">
      <div className="flex justify-between items-center mb-4">
        <Badge variant="secondary" className="font-bold"><Timer className="w-3 h-3 mr-1" /> {timeLeft}s</Badge>
        <Badge variant="outline" className="font-bold">Station Level {level}</Badge>
      </div>

      <p className="text-sm text-muted-foreground mb-3 text-center font-medium">
        Build the space station! Select a module, then place it on the matching blueprint position.
      </p>

      <div className="flex flex-wrap gap-2 justify-center mb-4">
        {MODULES.map((mod) => (
          <Button
            key={mod.id}
            variant={selectedModule === mod.id ? "default" : "outline"}
            size="sm"
            className={`gap-1 font-bold text-xs ${selectedModule === mod.id ? "ring-2 ring-offset-2" : ""}`}
            onClick={() => setSelectedModule(mod.id)}
            data-testid={`button-module-${mod.id}`}
          >
            {mod.emoji} {mod.name}
          </Button>
        ))}
      </div>

      <div className="grid gap-1 mx-auto mb-4" style={{ gridTemplateColumns: `repeat(${SIZE}, 1fr)`, maxWidth: 260 }}>
        {Array.from({ length: SIZE }, (_, y) =>
          Array.from({ length: SIZE }, (_, x) => {
            const key = `${x},${y}`;
            const target = blueprint.find((b) => b.x === x && b.y === y);
            const placedMod = placed[key] ? MODULES.find((m) => m.id === placed[key]) : null;
            const isCorrect = target && placed[key] === target.moduleId;

            return (
              <motion.button
                key={key}
                whileTap={{ scale: 0.9 }}
                className={`w-15 h-15 rounded-lg border-2 flex flex-col items-center justify-center text-lg transition-colors p-1 ${
                  placedMod
                    ? isCorrect ? "bg-green-500/20 border-green-500" : "bg-red-500/20 border-red-500"
                    : target
                    ? "bg-indigo-500/10 border-indigo-500/40 border-dashed hover:border-indigo-500 cursor-pointer"
                    : "bg-muted/30 border-border/30"
                }`}
                onClick={() => placeModule(x, y)}
                data-testid={`cell-${x}-${y}`}
              >
                {placedMod ? (
                  <span className="text-xl">{placedMod.emoji}</span>
                ) : target ? (
                  <span className="text-[10px] font-bold text-muted-foreground">
                    {MODULES.find((m) => m.id === target.moduleId)?.emoji}
                  </span>
                ) : null}
              </motion.button>
            );
          })
        )}
      </div>

      {feedback && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`text-center font-bold mb-3 ${feedback.includes("+") ? "text-green-500" : "text-orange-500"}`}>
          {feedback}
        </motion.p>
      )}

      <p className="text-xs text-muted-foreground text-center font-medium">
        Match the blueprint hints to build your station correctly!
      </p>
    </Card>
  );
}

function MazeGame({ onScore, onEnd, score }: MiniGameProps) {
  const SIZE = 7;
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
  const [exitPos] = useState({ x: SIZE - 1, y: SIZE - 1 });
  const [walls, setWalls] = useState<boolean[][]>(() => {
    const w = Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => Math.random() < 0.3));
    w[0][0] = false;
    w[SIZE - 1][SIZE - 1] = false;
    return w;
  });
  const [timeLeft, setTimeLeft] = useState(45);
  const [level, setLevel] = useState(1);
  const [shifting, setShifting] = useState(false);
  const [stars, setStars] = useState<{ x: number; y: number }[]>(() => {
    const s = [];
    for (let i = 0; i < 3; i++) {
      s.push({ x: 1 + Math.floor(Math.random() * (SIZE - 2)), y: 1 + Math.floor(Math.random() * (SIZE - 2)) });
    }
    return s;
  });
  const scoreRef = useRef(score);
  scoreRef.current = score;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timer); onEnd(scoreRef.current); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const playerPosRef = useRef(playerPos);
  playerPosRef.current = playerPos;

  useEffect(() => {
    const shift = setInterval(() => {
      setShifting(true);
      setTimeout(() => {
        const pp = playerPosRef.current;
        setWalls(Array.from({ length: SIZE }, (_, r) =>
          Array.from({ length: SIZE }, (_, c) => {
            if ((r === pp.y && c === pp.x) || (r === exitPos.y && c === exitPos.x)) return false;
            if (r === 0 && c === 0) return false;
            return Math.random() < 0.3;
          })
        ));
        setTimeout(() => setShifting(false), 300);
      }, 200);
    }, 3000);
    return () => clearInterval(shift);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      let nx = playerPos.x, ny = playerPos.y;
      if (e.key === "ArrowUp") ny--;
      else if (e.key === "ArrowDown") ny++;
      else if (e.key === "ArrowLeft") nx--;
      else if (e.key === "ArrowRight") nx++;
      else return;
      e.preventDefault();

      if (nx < 0 || nx >= SIZE || ny < 0 || ny >= SIZE) return;
      if (walls[ny][nx]) return;

      setPlayerPos({ x: nx, y: ny });

      const starIdx = stars.findIndex((s) => s.x === nx && s.y === ny);
      if (starIdx >= 0) {
        onScore(15);
        setStars((prev) => prev.filter((_, i) => i !== starIdx));
      }

      if (nx === exitPos.x && ny === exitPos.y) {
        onScore(50);
        setPlayerPos({ x: 0, y: 0 });
        setLevel((l) => l + 1);
        setStars(Array.from({ length: 3 }, () => ({
          x: 1 + Math.floor(Math.random() * (SIZE - 2)),
          y: 1 + Math.floor(Math.random() * (SIZE - 2)),
        })));
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [playerPos, walls, stars]);

  const movePlayer = (dx: number, dy: number) => {
    const nx = playerPos.x + dx;
    const ny = playerPos.y + dy;
    if (nx < 0 || nx >= SIZE || ny < 0 || ny >= SIZE || walls[ny][nx]) return;
    setPlayerPos({ x: nx, y: ny });

    const starIdx = stars.findIndex((s) => s.x === nx && s.y === ny);
    if (starIdx >= 0) {
      onScore(15);
      setStars((prev) => prev.filter((_, i) => i !== starIdx));
    }

    if (nx === exitPos.x && ny === exitPos.y) {
      onScore(50);
      setPlayerPos({ x: 0, y: 0 });
      setLevel((l) => l + 1);
    }
  };

  return (
    <Card className="p-6 max-w-md mx-auto border-border">
      <div className="flex justify-between items-center mb-4">
        <Badge variant="secondary" className="font-bold"><Timer className="w-3 h-3 mr-1" /> {timeLeft}s</Badge>
        <Badge variant="outline" className="font-bold">Level {level}</Badge>
      </div>

      {shifting && (
        <div className="text-center text-xs font-bold text-cyan-400 mb-1 animate-pulse">
          ⚡ QUANTUM SHIFT ⚡
        </div>
      )}

      <div className="grid gap-1 mx-auto mb-4" style={{ gridTemplateColumns: `repeat(${SIZE}, 1fr)`, maxWidth: 280 }}>
        {walls.map((row, y) =>
          row.map((isWall, x) => {
            const isPlayer = playerPos.x === x && playerPos.y === y;
            const isExit = x === exitPos.x && y === exitPos.y;
            const hasStar = stars.some((s) => s.x === x && s.y === y);
            return (
              <div
                key={`${y}-${x}`}
                className={`w-9 h-9 rounded flex items-center justify-center text-lg font-bold ${
                  shifting ? "opacity-70" : ""
                } ${
                  isWall
                    ? "bg-purple-700 border-2 border-purple-500 shadow-[inset_0_0_8px_rgba(168,85,247,0.5)]"
                    : isExit
                    ? "bg-green-500/30 border-2 border-green-400 shadow-[0_0_8px_rgba(74,222,128,0.4)]"
                    : "bg-slate-800/60 border border-slate-700/50"
                }`}
                style={isWall ? { transition: "all 0.3s ease" } : { transition: "all 0.3s ease" }}
              >
                {isWall && "🧱"}
                {isPlayer && "🚀"}
                {hasStar && !isPlayer && !isWall && "⭐"}
                {isExit && !isPlayer && !isWall && "🚪"}
              </div>
            );
          })
        )}
      </div>

      <div className="grid grid-cols-3 gap-1 max-w-[140px] mx-auto">
        <div />
        <Button size="sm" variant="outline" onClick={() => movePlayer(0, -1)} data-testid="button-up">▲</Button>
        <div />
        <Button size="sm" variant="outline" onClick={() => movePlayer(-1, 0)} data-testid="button-left">◀</Button>
        <Button size="sm" variant="outline" onClick={() => movePlayer(0, 1)} data-testid="button-down">▼</Button>
        <Button size="sm" variant="outline" onClick={() => movePlayer(1, 0)} data-testid="button-right">▶</Button>
      </div>

      <p className="text-xs text-muted-foreground text-center mt-3 font-medium">
        Walls shift every few seconds! Use arrow keys or buttons to navigate.
      </p>
    </Card>
  );
}

function MemoryGame({ onScore, onEnd, score }: MiniGameProps) {
  const fossils = ["🦕", "🦖", "🐚", "🦴", "🌿", "🪨", "🐟", "🦑"];

  const [cards, setCards] = useState<{ id: number; emoji: string; flipped: boolean; matched: boolean }[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [pairs, setPairs] = useState(0);
  const scoreRef = useRef(score);
  scoreRef.current = score;

  useEffect(() => {
    const subset = fossils.slice(0, 6);
    const deck = [...subset, ...subset]
      .sort(() => Math.random() - 0.5)
      .map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }));
    setCards(deck);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timer); onEnd(scoreRef.current); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const flipCard = (idx: number) => {
    if (cards[idx].flipped || cards[idx].matched || selected.length >= 2) return;

    const newCards = [...cards];
    newCards[idx].flipped = true;
    setCards(newCards);
    const newSelected = [...selected, idx];
    setSelected(newSelected);

    if (newSelected.length === 2) {
      const [a, b] = newSelected;
      if (cards[a].emoji === newCards[b].emoji) {
        setTimeout(() => {
          const matched = [...newCards];
          matched[a].matched = true;
          matched[b].matched = true;
          setCards(matched);
          setSelected([]);
          setPairs((p) => p + 1);
          onScore(25);

          if (matched.every((c) => c.matched)) {
            setTimeout(() => {
              const subset = fossils.sort(() => Math.random() - 0.5).slice(0, 6);
              const newDeck = [...subset, ...subset]
                .sort(() => Math.random() - 0.5)
                .map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }));
              setCards(newDeck);
              setPairs(0);
            }, 1000);
          }
        }, 300);
      } else {
        setTimeout(() => {
          const reset = [...newCards];
          reset[a].flipped = false;
          reset[b].flipped = false;
          setCards(reset);
          setSelected([]);
        }, 800);
      }
    }
  };

  return (
    <Card className="p-6 max-w-md mx-auto border-border">
      <div className="flex justify-between items-center mb-4">
        <Badge variant="secondary" className="font-bold"><Timer className="w-3 h-3 mr-1" /> {timeLeft}s</Badge>
        <Badge variant="outline" className="font-bold">Pairs: {pairs}</Badge>
      </div>

      <div className="grid grid-cols-4 gap-2 mx-auto max-w-[280px]">
        {cards.map((card, i) => (
          <motion.button
            key={card.id}
            whileTap={{ scale: 0.95 }}
            className={`w-16 h-16 rounded-lg flex items-center justify-center text-2xl border-2 transition-all ${
              card.matched
                ? "bg-green-500/20 border-green-500"
                : card.flipped
                ? "bg-amber-500/20 border-amber-500"
                : "bg-muted border-border hover:border-purple-500 cursor-pointer"
            }`}
            onClick={() => flipCard(i)}
            data-testid={`card-${i}`}
          >
            {card.flipped || card.matched ? card.emoji : "?"}
          </motion.button>
        ))}
      </div>

      <p className="text-xs text-muted-foreground text-center mt-4 font-medium">
        Find all matching fossil pairs!
      </p>
    </Card>
  );
}
