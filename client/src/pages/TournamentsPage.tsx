import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Trophy, Users, Loader2, ArrowLeft, Zap, Coins, Clock, CheckCircle,
  Swords, Star, Medal, Timer, Play, ChevronRight, Crown, Lock
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";

interface TournamentQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

interface Tournament {
  id: number;
  title: string;
  description: string;
  type: string;
  status: string;
  packId: number | null;
  questions: TournamentQuestion[];
  maxTeams: number;
  startTime: string;
  endTime: string;
  xpReward: number;
  coinReward: number;
  createdAt: string;
}

interface TournamentEntry {
  id: number;
  tournamentId: number;
  teamId: number;
  teamName: string;
  score: number;
  timeTaken: number;
  completed: boolean;
  playedBy: number[];
  submittedAt: string | null;
}

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  upcoming: { bg: "bg-blue-500/10", text: "text-blue-600 dark:text-blue-400", label: "Upcoming" },
  active: { bg: "bg-green-500/10", text: "text-green-600 dark:text-green-400", label: "Live Now!" },
  completed: { bg: "bg-gray-500/10", text: "text-gray-600 dark:text-gray-400", label: "Ended" },
};

function formatTimeLeft(endTime: string): string {
  const diff = new Date(endTime).getTime() - Date.now();
  if (diff <= 0) return "Ended";
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  if (hours > 24) return `${Math.floor(hours / 24)}d ${hours % 24}h left`;
  if (hours > 0) return `${hours}h ${mins}m left`;
  return `${mins}m left`;
}

export default function TournamentsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [viewingTournament, setViewingTournament] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  const userTeamId = (user as any)?.teamId;

  const { data: tournaments = [], isLoading } = useQuery<Tournament[]>({
    queryKey: ["/api/tournaments"],
    refetchInterval: 30000,
  });

  const { data: tournamentDetail } = useQuery<{ tournament: Tournament; entries: TournamentEntry[] }>({
    queryKey: ["/api/tournaments", viewingTournament],
    enabled: viewingTournament !== null,
    refetchInterval: 10000,
  });

  const joinMutation = useMutation({
    mutationFn: async (tournamentId: number) => {
      const res = await apiRequest("POST", `/api/tournaments/${tournamentId}/join`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      if (viewingTournament) queryClient.invalidateQueries({ queryKey: ["/api/tournaments", viewingTournament] });
      toast({ title: "Team Registered!", description: "Your team has been entered into the tournament!" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const active = tournaments.filter(t => t.status === "active");
  const upcoming = tournaments.filter(t => t.status === "upcoming");
  const completed = tournaments.filter(t => t.status === "completed");

  if (playing && viewingTournament && tournamentDetail) {
    return (
      <TournamentPlay
        tournament={tournamentDetail.tournament}
        onFinish={() => {
          setPlaying(false);
          queryClient.invalidateQueries({ queryKey: ["/api/tournaments", viewingTournament] });
        }}
        userId={(user as any)?.id}
      />
    );
  }

  if (viewingTournament && tournamentDetail) {
    const { tournament, entries } = tournamentDetail;
    const style = STATUS_STYLES[tournament.status] || STATUS_STYLES.upcoming;
    const myEntry = entries.find(e => e.teamId === userTeamId);
    const hasPlayed = myEntry && Array.isArray(myEntry.playedBy) && myEntry.playedBy.includes((user as any)?.id);
    const canPlay = tournament.status === "active" && myEntry && !hasPlayed;

    return (
      <div className="max-w-3xl mx-auto p-4 space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setViewingTournament(null)} className="gap-1" data-testid="button-back-tournaments">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>

        <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-yellow-500 via-amber-500 to-orange-500 p-6 text-white">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Trophy className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Badge className={`${style.bg} ${style.text} border-0 text-xs font-bold`}>{style.label}</Badge>
                <Badge className="bg-white/20 text-white border-0 text-xs">{tournament.type === "community" ? "Community Pack" : "Official"}</Badge>
              </div>
              <h1 className="text-2xl font-black" data-testid="text-tournament-title">{tournament.title}</h1>
              {tournament.description && <p className="text-sm opacity-90 mt-1">{tournament.description}</p>}
              <div className="flex items-center gap-4 mt-2 text-xs opacity-80">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatTimeLeft(tournament.endTime)}</span>
                <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {entries.length}/{tournament.maxTeams} teams</span>
                <span className="flex items-center gap-1"><Star className="w-3 h-3" /> {(tournament.questions as TournamentQuestion[]).length} questions</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4 text-center">
            <Zap className="w-5 h-5 mx-auto text-purple-500 mb-1" />
            <p className="text-lg font-black">{tournament.xpReward}</p>
            <p className="text-[10px] text-muted-foreground">XP Reward (1st)</p>
          </Card>
          <Card className="p-4 text-center">
            <Coins className="w-5 h-5 mx-auto text-yellow-500 mb-1" />
            <p className="text-lg font-black">{tournament.coinReward}</p>
            <p className="text-[10px] text-muted-foreground">Coin Reward (1st)</p>
          </Card>
        </div>

        {!userTeamId && (
          <Card className="p-4 bg-amber-500/5 border-amber-500/20">
            <p className="text-sm text-center flex items-center justify-center gap-2">
              <Lock className="w-4 h-4 text-amber-500" />
              You need to be on a <span className="font-bold">team</span> to join tournaments!
            </p>
          </Card>
        )}

        {userTeamId && !myEntry && tournament.status !== "completed" && (
          <Button className="w-full gap-2 font-bold text-base py-6" onClick={() => joinMutation.mutate(tournament.id)} disabled={joinMutation.isPending} data-testid="button-join-tournament">
            {joinMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Swords className="w-5 h-5" />}
            Enter Tournament
          </Button>
        )}

        {canPlay && (
          <Button className="w-full gap-2 font-bold text-base py-6 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600" onClick={() => setPlaying(true)} data-testid="button-play-tournament">
            <Play className="w-5 h-5" /> Play Tournament
          </Button>
        )}

        {hasPlayed && (
          <Card className="p-4 bg-green-500/5 border-green-500/20">
            <p className="text-sm text-center flex items-center justify-center gap-2 text-green-600 dark:text-green-400 font-bold">
              <CheckCircle className="w-4 h-4" /> You've completed this tournament!
            </p>
          </Card>
        )}

        <Card className="p-4">
          <h3 className="font-bold flex items-center gap-2 mb-3">
            <Medal className="w-4 h-4 text-yellow-500" /> Leaderboard
          </h3>
          {entries.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No teams registered yet.</p>
          ) : (
            <div className="space-y-2">
              {entries.map((entry, i) => (
                <div
                  key={entry.id}
                  className={`flex items-center gap-3 p-2.5 rounded-lg ${entry.teamId === userTeamId ? "bg-primary/5 ring-1 ring-primary/20" : "bg-muted/30"}`}
                  data-testid={`entry-${entry.id}`}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${
                    i === 0 ? "bg-yellow-500 text-white" : i === 1 ? "bg-gray-400 text-white" : i === 2 ? "bg-amber-700 text-white" : "bg-muted text-muted-foreground"
                  }`}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate flex items-center gap-1">
                      {entry.teamName}
                      {entry.teamId === userTeamId && <Badge variant="outline" className="text-[9px] px-1 py-0">You</Badge>}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {entry.completed ? "All members played" : `${(entry.playedBy || []).length} played`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-purple-500">{entry.score.toLocaleString()}</p>
                    <p className="text-[10px] text-muted-foreground">{entry.timeTaken}s</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <div className="flex items-center gap-3">
        <Trophy className="w-7 h-7 text-yellow-500" />
        <h1 className="text-2xl font-black" data-testid="text-tournaments-title">Tournaments</h1>
      </div>

      <Card className="p-4 bg-gradient-to-r from-yellow-500/5 to-orange-500/5 border-yellow-500/20">
        <p className="text-sm text-muted-foreground">
          <span className="font-bold text-foreground">Team Tournaments</span> are timed science quiz competitions between teams. Register your team, answer questions, and compete for XP and coin rewards! Each team member plays individually and scores are combined.
        </p>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-muted-foreground" /></div>
      ) : tournaments.length === 0 ? (
        <Card className="p-8 text-center">
          <Trophy className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground font-medium">No tournaments yet!</p>
          <p className="text-sm text-muted-foreground">Check back soon for upcoming competitions.</p>
        </Card>
      ) : (
        <>
          {active.length > 0 && (
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-green-600 dark:text-green-400 mb-2 flex items-center gap-1">
                <Play className="w-3.5 h-3.5" /> Live Now
              </h2>
              <div className="space-y-2">
                {active.map(t => <TournamentCard key={t.id} tournament={t} onClick={() => setViewingTournament(t.id)} />)}
              </div>
            </div>
          )}

          {upcoming.length > 0 && (
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Upcoming
              </h2>
              <div className="space-y-2">
                {upcoming.map(t => <TournamentCard key={t.id} tournament={t} onClick={() => setViewingTournament(t.id)} />)}
              </div>
            </div>
          )}

          {completed.length > 0 && (
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" /> Completed
              </h2>
              <div className="space-y-2">
                {completed.map(t => <TournamentCard key={t.id} tournament={t} onClick={() => setViewingTournament(t.id)} />)}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function TournamentCard({ tournament, onClick }: { tournament: Tournament; onClick: () => void }) {
  const style = STATUS_STYLES[tournament.status] || STATUS_STYLES.upcoming;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card
        className="p-4 cursor-pointer hover:bg-muted/30 transition-colors"
        onClick={onClick}
        data-testid={`card-tournament-${tournament.id}`}
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            tournament.status === "active" ? "bg-gradient-to-br from-green-500 to-emerald-500" :
            tournament.status === "upcoming" ? "bg-gradient-to-br from-blue-500 to-cyan-500" :
            "bg-gradient-to-br from-gray-400 to-gray-500"
          }`}>
            <Trophy className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <p className="text-sm font-bold truncate">{tournament.title}</p>
              <Badge className={`${style.bg} ${style.text} border-0 text-[9px] px-1.5 py-0`}>{style.label}</Badge>
              {tournament.type === "community" && (
                <Badge variant="outline" className="text-[9px] px-1 py-0">Community</Badge>
              )}
            </div>
            <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-0.5"><Star className="w-2.5 h-2.5" /> {(tournament.questions as TournamentQuestion[]).length}Q</span>
              <span className="flex items-center gap-0.5"><Zap className="w-2.5 h-2.5" /> {tournament.xpReward} XP</span>
              <span className="flex items-center gap-0.5"><Coins className="w-2.5 h-2.5" /> {tournament.coinReward}</span>
              {tournament.status !== "completed" && <span>{formatTimeLeft(tournament.endTime)}</span>}
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
        </div>
      </Card>
    </motion.div>
  );
}

function TournamentPlay({ tournament, onFinish, userId }: { tournament: Tournament; onFinish: () => void; userId: number }) {
  const { toast } = useToast();
  const questions = tournament.questions as TournamentQuestion[];
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [answered, setAnswered] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [totalTime, setTotalTime] = useState(0);
  const [finished, setFinished] = useState(false);
  const [shuffledOptions, setShuffledOptions] = useState<{ text: string; originalIndex: number }[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval>>();
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    if (questions[currentQ]) {
      const opts = questions[currentQ].options.map((text, i) => ({ text, originalIndex: i }));
      for (let i = opts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [opts[i], opts[j]] = [opts[j], opts[i]];
      }
      setShuffledOptions(opts);
    }
  }, [currentQ]);

  useEffect(() => {
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleTimeout();
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const handleTimeout = () => {
    setCombo(0);
    nextQuestion();
  };

  const submitMutation = useMutation({
    mutationFn: async ({ score, timeTaken }: { score: number; timeTaken: number }) => {
      const res = await apiRequest("POST", `/api/tournaments/${tournament.id}/submit`, { score, timeTaken });
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Tournament Round Complete!",
        description: `You scored ${score} points! Earned ${data.rewards.xp} XP and ${data.rewards.coins} coins.`,
      });
      onFinish();
    },
    onError: (e: any) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
      onFinish();
    },
  });

  const handleAnswer = (optionIndex: number) => {
    if (answered !== null) return;
    const originalIndex = shuffledOptions[optionIndex].originalIndex;
    setAnswered(optionIndex);
    const correct = originalIndex === questions[currentQ].correctIndex;
    if (correct) {
      const points = 15 + combo * 5;
      setScore(prev => prev + points);
      setCombo(prev => prev + 1);
      setTimeLeft(prev => Math.min(prev + 3, 30));
    } else {
      setCombo(0);
      setTimeLeft(prev => Math.max(prev - 3, 1));
    }
    setTimeout(() => nextQuestion(), 1200);
  };

  const nextQuestion = () => {
    setAnswered(null);
    if (currentQ + 1 >= questions.length) {
      clearInterval(timerRef.current);
      const totalTimeTaken = Math.floor((Date.now() - startTimeRef.current) / 1000);
      setTotalTime(totalTimeTaken);
      setFinished(true);
    } else {
      setCurrentQ(prev => prev + 1);
      setTimeLeft(30);
    }
  };

  useEffect(() => {
    if (finished && !submitMutation.isPending) {
      const totalTimeTaken = Math.floor((Date.now() - startTimeRef.current) / 1000);
      submitMutation.mutate({ score, timeTaken: totalTimeTaken });
    }
  }, [finished]);

  if (finished) {
    return (
      <div className="max-w-md mx-auto p-4">
        <Card className="p-8 text-center space-y-4">
          <Trophy className="w-16 h-16 mx-auto text-yellow-500" />
          <h2 className="text-2xl font-black">Tournament Complete!</h2>
          <p className="text-3xl font-black text-purple-500">{score} pts</p>
          <p className="text-sm text-muted-foreground">
            {questions.length} questions in {totalTime}s
          </p>
          {submitMutation.isPending && (
            <p className="text-sm flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Submitting score...</p>
          )}
        </Card>
      </div>
    );
  }

  const q = questions[currentQ];
  if (!q) return null;

  return (
    <div className="max-w-lg mx-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <Badge variant="outline" className="font-bold">{currentQ + 1}/{questions.length}</Badge>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="gap-1 font-bold"><Zap className="w-3 h-3" /> {score}</Badge>
          {combo > 1 && <Badge className="bg-orange-500 text-white text-xs gap-0.5">x{combo}</Badge>}
        </div>
      </div>

      <div className="relative h-2 bg-muted rounded-full overflow-hidden">
        <motion.div
          className={`absolute inset-y-0 left-0 rounded-full ${timeLeft <= 5 ? "bg-red-500" : timeLeft <= 10 ? "bg-yellow-500" : "bg-green-500"}`}
          initial={false}
          animate={{ width: `${(timeLeft / 30) * 100}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
      <div className="text-center">
        <span className={`text-sm font-bold ${timeLeft <= 5 ? "text-red-500" : "text-muted-foreground"}`}>
          <Timer className="w-3.5 h-3.5 inline mr-1" />{timeLeft}s
        </span>
      </div>

      <Card className="p-5">
        <h3 className="text-base font-bold mb-4 leading-relaxed">{q.question}</h3>
        <div className="space-y-2">
          {shuffledOptions.map((opt, i) => {
            const isCorrect = opt.originalIndex === q.correctIndex;
            const isSelected = answered === i;
            let btnClass = "w-full justify-start text-left h-auto py-3 px-4 font-medium";
            if (answered !== null) {
              if (isCorrect) btnClass += " bg-green-500/10 border-green-500 text-green-700 dark:text-green-400";
              else if (isSelected) btnClass += " bg-red-500/10 border-red-500 text-red-700 dark:text-red-400";
            }
            return (
              <Button
                key={i}
                variant="outline"
                className={btnClass}
                onClick={() => handleAnswer(i)}
                disabled={answered !== null}
                data-testid={`button-option-${i}`}
              >
                <span className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold mr-3 shrink-0">
                  {String.fromCharCode(65 + i)}
                </span>
                {opt.text}
              </Button>
            );
          })}
        </div>
        {answered !== null && q.explanation && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-muted-foreground mt-3 bg-muted/30 rounded-lg p-2">
            {q.explanation}
          </motion.p>
        )}
      </Card>
    </div>
  );
}
