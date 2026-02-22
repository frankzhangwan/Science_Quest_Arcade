import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Heart, Rocket, Plus, Trash2, Play, ArrowLeft,
  Users, Trophy, Timer, CheckCircle, XCircle, Sparkles,
  BookOpen, Gamepad2, Star
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import type { CommunityPack, CommunityQuestion } from "@shared/schema";

type TabType = "browse" | "create" | "my-packs";

const GAME_MODE_OPTIONS = [
  { value: "speed_quiz", label: "Speed Quiz" },
  { value: "matching", label: "Matching Game" },
  { value: "sorting", label: "Sorting Game" },
];

interface QuestionDraft {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const emptyQuestion = (): QuestionDraft => ({
  question: "",
  options: ["", "", "", ""],
  correctIndex: 0,
  explanation: "",
});

type PackWithQuestions = CommunityPack & { questions: CommunityQuestion[] };

export default function CommunityPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState<TabType>("browse");
  const [playingPack, setPlayingPack] = useState<PackWithQuestions | null>(null);

  const { data: packs = [], isLoading } = useQuery<CommunityPack[]>({
    queryKey: ["/api/community/packs"],
  });

  const { data: myPacks = [] } = useQuery<CommunityPack[]>({
    queryKey: ["/api/community/my-packs"],
  });

  if (playingPack) {
    return (
      <PlayCommunityPack
        pack={playingPack}
        onBack={() => setPlayingPack(null)}
        onFinish={() => {
          setPlayingPack(null);
          queryClient.invalidateQueries({ queryKey: ["/api/community/packs"] });
          queryClient.invalidateQueries({ queryKey: ["/api/user"] });
        }}
      />
    );
  }

  return (
    <div className="min-h-screen max-w-5xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <Users className="w-8 h-8 text-cyan-400" />
        <h1 className="text-3xl font-black tracking-tight">Community Hub</h1>
      </div>

      <div className="flex gap-2 mb-6">
        {([
          { id: "browse" as TabType, label: "Browse Packs", icon: BookOpen },
          { id: "create" as TabType, label: "Create Pack", icon: Plus },
          { id: "my-packs" as TabType, label: "My Packs", icon: Star },
        ]).map((t) => (
          <Button
            key={t.id}
            variant={tab === t.id ? "default" : "outline"}
            onClick={() => setTab(t.id)}
            className="gap-2 font-bold"
            data-testid={`tab-${t.id}`}
          >
            <t.icon className="w-4 h-4" /> {t.label}
          </Button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === "browse" && (
          <motion.div key="browse" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <BrowseTab packs={packs} isLoading={isLoading} onPlay={setPlayingPack} />
          </motion.div>
        )}
        {tab === "create" && (
          <motion.div key="create" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <CreateTab onCreated={() => {
              setTab("my-packs");
              queryClient.invalidateQueries({ queryKey: ["/api/community/packs"] });
              queryClient.invalidateQueries({ queryKey: ["/api/community/my-packs"] });
            }} />
          </motion.div>
        )}
        {tab === "my-packs" && (
          <motion.div key="my-packs" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <MyPacksTab packs={myPacks} onPlay={setPlayingPack} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function BrowseTab({ packs, isLoading, onPlay }: { packs: CommunityPack[]; isLoading: boolean; onPlay: (p: PackWithQuestions) => void }) {
  const [search, setSearch] = useState("");

  const filtered = packs.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.creatorName.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return <div className="text-center py-12 text-muted-foreground font-semibold">Loading packs...</div>;
  }

  return (
    <div>
      <Input
        placeholder="Search packs by title or creator..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-4 max-w-md"
        data-testid="input-search-packs"
      />

      {filtered.length === 0 ? (
        <Card className="p-8 text-center border-border">
          <BookOpen className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
          <p className="text-lg font-bold mb-1">No packs yet!</p>
          <p className="text-sm text-muted-foreground">Be the first to create a question pack for the community.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((pack) => (
            <PackCard key={pack.id} pack={pack} onPlay={onPlay} showCreator />
          ))}
        </div>
      )}
    </div>
  );
}

function PackCard({ pack, onPlay, showCreator, onDelete }: {
  pack: CommunityPack;
  onPlay: (p: PackWithQuestions) => void;
  showCreator?: boolean;
  onDelete?: (id: number) => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loadingPlay, setLoadingPlay] = useState(false);
  const [liked, setLiked] = useState(false);
  const [boosted, setBoosted] = useState(false);
  const [localLikes, setLocalLikes] = useState(pack.likes);
  const [localBoosts, setLocalBoosts] = useState(pack.boosts);

  useEffect(() => {
    if (user) {
      apiRequest("GET", `/api/community/packs/${pack.id}/reactions`).then(async (res) => {
        const data = await res.json();
        setLiked(data.liked);
        setBoosted(data.boosted);
      }).catch(() => {});
    }
  }, [pack.id, user]);

  const handlePlay = async () => {
    setLoadingPlay(true);
    try {
      const res = await apiRequest("GET", `/api/community/packs/${pack.id}`);
      const data = await res.json();
      onPlay(data as PackWithQuestions);
    } catch {
      toast({ title: "Error", description: "Failed to load pack", variant: "destructive" });
    }
    setLoadingPlay(false);
  };

  const handleReact = async (type: "like" | "boost") => {
    try {
      const res = await apiRequest("POST", `/api/community/packs/${pack.id}/react`, { type });
      const data = await res.json();
      if (type === "like") {
        setLiked(data.action === "added");
        setLocalLikes((l) => data.action === "added" ? l + 1 : Math.max(0, l - 1));
      } else {
        setBoosted(data.action === "added");
        setLocalBoosts((b) => data.action === "added" ? b + 1 : Math.max(0, b - 1));
      }
    } catch {
      toast({ title: "Error", description: "Can't react to your own pack", variant: "destructive" });
    }
  };

  const isOwn = user?.id === pack.creatorId;

  return (
    <Card className="p-4 border-border hover:border-cyan-500/30 transition-colors" data-testid={`card-pack-${pack.id}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <h3 className="font-bold text-lg leading-tight">{pack.title}</h3>
          {showCreator && (
            <p className="text-xs text-muted-foreground font-semibold mt-0.5">by {pack.creatorName}</p>
          )}
        </div>
        <Badge variant="secondary" className="text-[10px] font-bold ml-2">{pack.gameMode === "speed_quiz" ? "Quiz" : pack.gameMode === "matching" ? "Match" : "Sort"}</Badge>
      </div>

      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{pack.description}</p>

      <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
        <span className="flex items-center gap-1"><Play className="w-3 h-3" /> {pack.plays}</span>
        <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {localLikes}</span>
        <span className="flex items-center gap-1"><Rocket className="w-3 h-3" /> {localBoosts}</span>
        <Badge variant="outline" className="text-[10px]">Y{pack.yearLevel}</Badge>
      </div>

      <div className="flex gap-2">
        <Button size="sm" onClick={handlePlay} disabled={loadingPlay} className="gap-1.5 font-bold flex-1" data-testid={`button-play-pack-${pack.id}`}>
          <Gamepad2 className="w-3.5 h-3.5" /> {loadingPlay ? "Loading..." : "Play"}
        </Button>
        {!isOwn && (
          <>
            <Button size="sm" variant={liked ? "default" : "outline"} onClick={() => handleReact("like")} className="gap-1 font-bold" data-testid={`button-like-pack-${pack.id}`}>
              <Heart className={`w-3.5 h-3.5 ${liked ? "fill-current" : ""}`} />
            </Button>
            <Button size="sm" variant={boosted ? "default" : "outline"} onClick={() => handleReact("boost")} className="gap-1 font-bold bg-gradient-to-r from-purple-500 to-pink-500 border-0 text-white hover:opacity-80" data-testid={`button-boost-pack-${pack.id}`}>
              <Rocket className={`w-3.5 h-3.5 ${boosted ? "fill-current" : ""}`} />
            </Button>
          </>
        )}
        {onDelete && isOwn && (
          <Button size="sm" variant="destructive" onClick={() => onDelete(pack.id)} className="gap-1 font-bold" data-testid={`button-delete-pack-${pack.id}`}>
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        )}
      </div>
    </Card>
  );
}

function MyPacksTab({ packs, onPlay }: { packs: CommunityPack[]; onPlay: (p: PackWithQuestions) => void }) {
  const { toast } = useToast();

  const deleteMut = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/community/packs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/my-packs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/packs"] });
      toast({ title: "Deleted!", description: "Your pack has been removed." });
    },
  });

  if (packs.length === 0) {
    return (
      <Card className="p-8 text-center border-border">
        <Star className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
        <p className="text-lg font-bold mb-1">No packs created yet</p>
        <p className="text-sm text-muted-foreground">Create your first question pack and share it with the community!</p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {packs.map((pack) => (
        <PackCard key={pack.id} pack={pack} onPlay={onPlay} onDelete={(id) => deleteMut.mutate(id)} />
      ))}
    </div>
  );
}

function CreateTab({ onCreated }: { onCreated: () => void }) {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [gameMode, setGameMode] = useState("speed_quiz");
  const [yearLevel, setYearLevel] = useState(7);
  const [questions, setQuestions] = useState<QuestionDraft[]>([emptyQuestion(), emptyQuestion(), emptyQuestion()]);
  const [submitting, setSubmitting] = useState(false);

  const updateQuestion = (idx: number, field: keyof QuestionDraft, value: any) => {
    setQuestions((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: value };
      return copy;
    });
  };

  const updateOption = (qIdx: number, oIdx: number, value: string) => {
    setQuestions((prev) => {
      const copy = [...prev];
      const opts = [...copy[qIdx].options];
      opts[oIdx] = value;
      copy[qIdx] = { ...copy[qIdx], options: opts };
      return copy;
    });
  };

  const addQuestion = () => {
    if (questions.length >= 20) return;
    setQuestions((prev) => [...prev, emptyQuestion()]);
  };

  const removeQuestion = (idx: number) => {
    if (questions.length <= 3) return;
    setQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast({ title: "Missing title", description: "Give your pack a name!", variant: "destructive" });
      return;
    }
    if (!description.trim()) {
      toast({ title: "Missing description", description: "Describe what your pack is about!", variant: "destructive" });
      return;
    }
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question.trim()) {
        toast({ title: `Question ${i + 1}`, description: "Enter the question text!", variant: "destructive" });
        return;
      }
      if (q.options.some((o) => !o.trim())) {
        toast({ title: `Question ${i + 1}`, description: "Fill in all 4 answer options!", variant: "destructive" });
        return;
      }
    }

    setSubmitting(true);
    try {
      await apiRequest("POST", "/api/community/packs", {
        title,
        description,
        gameMode,
        yearLevel,
        questions,
      });
      toast({ title: "Pack created!", description: "Your question pack is now live for everyone to play!" });
      onCreated();
    } catch {
      toast({ title: "Error", description: "Failed to create pack", variant: "destructive" });
    }
    setSubmitting(false);
  };

  return (
    <div className="max-w-2xl">
      <Card className="p-6 border-border mb-6">
        <h2 className="text-xl font-bold mb-4">Pack Details</h2>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-bold mb-1 block">Title</label>
            <Input
              placeholder="e.g. Solar System Challenge"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={60}
              data-testid="input-pack-title"
            />
          </div>

          <div>
            <label className="text-sm font-bold mb-1 block">Description</label>
            <Textarea
              placeholder="What is your pack about?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={200}
              rows={2}
              data-testid="input-pack-description"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-bold mb-1 block">Game Mode</label>
              <Select value={gameMode} onValueChange={setGameMode}>
                <SelectTrigger data-testid="select-game-mode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GAME_MODE_OPTIONS.map((m) => (
                    <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-bold mb-1 block">Year Level</label>
              <Select value={String(yearLevel)} onValueChange={(v) => setYearLevel(Number(v))}>
                <SelectTrigger data-testid="select-year-level">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[5, 6, 7, 8, 9].map((y) => (
                    <SelectItem key={y} value={String(y)}>Year {y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </Card>

      <h2 className="text-xl font-bold mb-3">Questions ({questions.length}/20)</h2>

      {questions.map((q, qIdx) => (
        <Card key={qIdx} className="p-4 border-border mb-3">
          <div className="flex items-center justify-between mb-3">
            <Badge variant="secondary" className="font-bold">Q{qIdx + 1}</Badge>
            {questions.length > 3 && (
              <Button size="sm" variant="ghost" onClick={() => removeQuestion(qIdx)} className="text-red-400 h-7 px-2" data-testid={`button-remove-q-${qIdx}`}>
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>

          <Input
            placeholder="Enter your question..."
            value={q.question}
            onChange={(e) => updateQuestion(qIdx, "question", e.target.value)}
            className="mb-3"
            data-testid={`input-question-${qIdx}`}
          />

          <div className="grid grid-cols-2 gap-2 mb-2">
            {q.options.map((opt, oIdx) => (
              <div key={oIdx} className="flex items-center gap-2">
                <button
                  type="button"
                  className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors ${
                    q.correctIndex === oIdx
                      ? "bg-emerald-500 text-white"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                  onClick={() => updateQuestion(qIdx, "correctIndex", oIdx)}
                  data-testid={`button-correct-${qIdx}-${oIdx}`}
                >
                  {q.correctIndex === oIdx ? <CheckCircle className="w-4 h-4" /> : String.fromCharCode(65 + oIdx)}
                </button>
                <Input
                  placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                  value={opt}
                  onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                  className="flex-1"
                  data-testid={`input-option-${qIdx}-${oIdx}`}
                />
              </div>
            ))}
          </div>

          <Input
            placeholder="Explanation (optional)"
            value={q.explanation}
            onChange={(e) => updateQuestion(qIdx, "explanation", e.target.value)}
            className="text-sm"
            data-testid={`input-explanation-${qIdx}`}
          />
        </Card>
      ))}

      <div className="flex gap-3 mt-4">
        {questions.length < 20 && (
          <Button variant="outline" onClick={addQuestion} className="gap-2 font-bold" data-testid="button-add-question">
            <Plus className="w-4 h-4" /> Add Question
          </Button>
        )}
        <Button onClick={handleSubmit} disabled={submitting} className="gap-2 font-bold" data-testid="button-publish-pack">
          <Sparkles className="w-4 h-4" /> {submitting ? "Publishing..." : "Publish Pack"}
        </Button>
      </div>
    </div>
  );
}

function PlayCommunityPack({ pack, onBack, onFinish }: { pack: PackWithQuestions; onBack: () => void; onFinish: () => void }) {
  const { toast } = useToast();
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [timeLeft, setTimeLeft] = useState(pack.questions.length * 10);
  const [gameOver, setGameOver] = useState(false);
  const [correct, setCorrect] = useState(0);
  const scoreRef = useRef(score);
  scoreRef.current = score;
  const questionsRef = useRef(pack.questions);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          setGameOver(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleAnswer = (idx: number) => {
    if (selected !== null || gameOver) return;
    setSelected(idx);
    setShowExplanation(true);

    const q = questionsRef.current[currentQ];
    const isCorrect = idx === q.correctIndex;
    if (isCorrect) {
      setScore((s) => s + 100);
      setCorrect((c) => c + 1);
    }

    setTimeout(() => {
      setSelected(null);
      setShowExplanation(false);
      if (currentQ + 1 >= questionsRef.current.length) {
        setGameOver(true);
      } else {
        setCurrentQ((q) => q + 1);
      }
    }, 2000);
  };

  const handleFinish = async () => {
    try {
      await apiRequest("POST", `/api/community/packs/${pack.id}/play`, {});
      toast({ title: "+25 XP!", description: "Thanks for playing a community pack!" });
      apiRequest("POST", "/api/daily-challenge/complete", { challengeType: "community-play" }).catch(() => {});
    } catch {}
    onFinish();
  };

  if (gameOver) {
    const pct = Math.round((correct / questionsRef.current.length) * 100);
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full">
          <Card className="p-8 text-center border-border">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
            <h1 className="text-3xl font-black mb-2" data-testid="text-community-result">Pack Complete!</h1>
            <p className="text-lg font-bold mb-1">{pack.title}</p>
            <p className="text-muted-foreground font-medium mb-4">
              {correct}/{questionsRef.current.length} correct ({pct}%)
            </p>
            <div className="flex gap-3 justify-center mb-4">
              <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 font-bold">
                Score: {scoreRef.current}
              </Badge>
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30 font-bold">
                +25 XP
              </Badge>
            </div>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={onBack} className="gap-2 font-bold" data-testid="button-back-community">
                <ArrowLeft className="w-4 h-4" /> Back
              </Button>
              <Button onClick={handleFinish} className="gap-2 font-bold" data-testid="button-collect-community">
                <Sparkles className="w-4 h-4" /> Collect Reward
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  const q = questionsRef.current[currentQ];

  return (
    <div className="min-h-screen max-w-3xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 font-semibold" data-testid="button-quit-community">
          <ArrowLeft className="w-4 h-4" /> Quit
        </Button>
        <div className="flex gap-2">
          <Badge variant="secondary" className="font-bold">
            <Timer className="w-3 h-3 mr-1" /> {timeLeft}s
          </Badge>
          <Badge variant="outline" className="font-bold">
            Score: {score}
          </Badge>
        </div>
      </div>

      <Card className="p-4 mb-2 border-border bg-gradient-to-r from-cyan-500/10 to-purple-500/10">
        <p className="text-sm font-bold text-muted-foreground">{pack.title} by {pack.creatorName}</p>
      </Card>

      <AnimatePresence mode="wait">
        <motion.div key={currentQ} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
          <Card className="p-6 mb-4 border-border">
            <Badge variant="secondary" className="mb-2 text-xs font-bold">
              Question {currentQ + 1}/{questionsRef.current.length}
            </Badge>
            <h2 className="text-lg font-bold">{q.question}</h2>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {q.options.map((opt, i) => {
              let extraClass = "";
              if (selected !== null) {
                if (i === q.correctIndex) extraClass = "border-emerald-500 bg-emerald-500/10";
                else if (i === selected) extraClass = "border-red-500 bg-red-500/10";
              }
              return (
                <Card
                  key={i}
                  className={`p-4 cursor-pointer border-2 border-border ${extraClass} ${selected === null ? "hover:border-cyan-500/50" : ""}`}
                  onClick={() => handleAnswer(i)}
                  data-testid={`button-community-answer-${i}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-md flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                      selected !== null && i === q.correctIndex ? "bg-emerald-500 text-white" :
                      selected === i && i !== q.correctIndex ? "bg-red-500 text-white" : "bg-muted text-muted-foreground"
                    }`}>
                      {selected !== null && i === q.correctIndex ? <CheckCircle className="w-5 h-5" /> :
                       selected === i && i !== q.correctIndex ? <XCircle className="w-5 h-5" /> :
                       String.fromCharCode(65 + i)}
                    </div>
                    <span className="font-semibold text-sm">{opt}</span>
                  </div>
                </Card>
              );
            })}
          </div>

          {showExplanation && q.explanation && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="p-4 mt-4 border-border bg-blue-500/5 border-blue-500/20">
                <p className="text-sm font-medium">{q.explanation}</p>
              </Card>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
