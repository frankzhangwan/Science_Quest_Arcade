import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft, Star, Zap, Trophy, Heart, Timer, Play, RotateCcw,
  CheckCircle, XCircle, ArrowRight, Sparkles, X
} from "lucide-react";
import type { GameMode } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";
import { getQuestionsForGame } from "@/lib/questionBank";

interface GamePlayerProps {
  game: GameMode;
  onBack: () => void;
  onComplete: (score: number) => void;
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
