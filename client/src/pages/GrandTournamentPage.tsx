import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Trophy, Users, Loader2, ArrowLeft, Zap, Coins, Clock,
  Swords, Star, Medal, Crown, Gem, User, Shield, Flame,
  FlaskConical, Brain, ChevronRight, Target, Award, MapPin
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { useState } from "react";
import { DISTRICTS, GRAND_TOURNAMENT_EVENTS, GRAND_TOURNAMENT_PRIZES } from "@/lib/gameData";

const EVENT_ICONS: Record<string, any> = {
  "solo-quiz-championship": Brain,
  "speed-science-sprint": Zap,
  "survival-showdown": Shield,
  "team-science-bowl": Users,
  "lab-challenge-relay": FlaskConical,
  "boss-rush-relay": Swords,
};

interface GrandEntry {
  id: number;
  tournamentId: number;
  userId: number | null;
  username: string;
  teamId: number | null;
  teamName: string | null;
  groupIndex: number;
  wins: number;
  losses: number;
  draws: number;
  points: number;
  totalScore: number;
  matchesPlayed: number;
  eliminated: boolean;
  knockoutSeed: number | null;
  finalRank: number | null;
}

interface GrandTournamentData {
  id: number;
  month: string;
  status: string;
  phase: string;
  district: string;
  eventType: string;
  scope: string;
  groups: any[];
  knockoutBracket: any[];
  standings: any[];
  currentRound: number;
  totalGroupRounds: number;
  prizes: any;
  entries: GrandEntry[];
  participantCount: number;
}

export default function GrandTournamentPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [selectedScope, setSelectedScope] = useState<"individual" | "team">("individual");
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);

  const { data, isLoading } = useQuery<{
    tournaments: GrandTournamentData[];
    currentMonth: string;
    userDistrict: string | null;
  }>({
    queryKey: ["/api/grand-tournament"],
  });

  const registerMutation = useMutation({
    mutationFn: async (eventType: string) => {
      const res = await apiRequest("POST", "/api/grand-tournament/register", { eventType });
      return res.json();
    },
    onSuccess: (data: any) => {
      toast({ title: "Registered!", description: data.message });
      queryClient.invalidateQueries({ queryKey: ["/api/grand-tournament"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const submitMutation = useMutation({
    mutationFn: async ({ eventType, score }: { eventType: string; score: number }) => {
      const res = await apiRequest("POST", "/api/grand-tournament/submit", { eventType, score });
      return res.json();
    },
    onSuccess: (data: any) => {
      toast({ title: "Score Submitted!", description: data.message });
      queryClient.invalidateQueries({ queryKey: ["/api/grand-tournament"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen" data-testid="loading-grand-tournament">
        <Loader2 className="w-8 h-8 animate-spin text-yellow-500" />
      </div>
    );
  }

  const tournaments = data?.tournaments || [];
  const userDistrict = selectedDistrict || data?.userDistrict || "year-7";
  const currentMonth = data?.currentMonth || "";
  const monthLabel = currentMonth ? new Date(currentMonth + "-01").toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "This Month";

  const events = selectedScope === "individual" ? GRAND_TOURNAMENT_EVENTS.individual : GRAND_TOURNAMENT_EVENTS.team;
  const districtTournaments = tournaments.filter(t => t.district === userDistrict);
  const scopeTournaments = districtTournaments.filter(t => t.scope === selectedScope);

  const allEvents = [...GRAND_TOURNAMENT_EVENTS.individual, ...GRAND_TOURNAMENT_EVENTS.team];
  const currentEvent = selectedEvent ? allEvents.find(e => e.id === selectedEvent) : null;
  const currentTournament = selectedEvent ? scopeTournaments.find(t => t.eventType === selectedEvent) : null;

  const userEntry = currentTournament?.entries?.find((e: GrandEntry) => e.userId === (user as any)?.id);
  const isRegistered = !!userEntry;

  const totalPrizePool = {
    coins: GRAND_TOURNAMENT_PRIZES.first.coins + GRAND_TOURNAMENT_PRIZES.second.coins + GRAND_TOURNAMENT_PRIZES.third.coins,
    gems: GRAND_TOURNAMENT_PRIZES.first.gems + GRAND_TOURNAMENT_PRIZES.second.gems + GRAND_TOURNAMENT_PRIZES.third.gems,
    xp: GRAND_TOURNAMENT_PRIZES.first.xp + GRAND_TOURNAMENT_PRIZES.second.xp + GRAND_TOURNAMENT_PRIZES.third.xp,
  };

  if (selectedEvent && currentEvent && currentTournament) {
    return (
      <EventDetailView
        event={currentEvent}
        tournament={currentTournament}
        userEntry={userEntry}
        isRegistered={isRegistered}
        onBack={() => setSelectedEvent(null)}
        onRegister={() => registerMutation.mutate(currentEvent.id)}
        onSubmitScore={(score: number) => submitMutation.mutate({ eventType: currentEvent.id, score })}
        isRegistering={registerMutation.isPending}
        isSubmitting={submitMutation.isPending}
        userId={(user as any)?.id}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto space-y-6"
      >
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-3">
            <Trophy className="w-10 h-10 text-yellow-400" />
            <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-400 to-orange-500" data-testid="title-grand-tournament">
              Grand Tournament
            </h1>
            <Trophy className="w-10 h-10 text-yellow-400" />
          </div>
          <p className="text-gray-400 text-lg">{monthLabel} - Monthly Round-Robin Championship</p>
        </div>

        <Card className="bg-gradient-to-r from-yellow-900/40 via-amber-900/40 to-orange-900/40 border-yellow-500/30 p-6">
          <div className="text-center space-y-3">
            <h2 className="text-2xl font-bold text-yellow-300 flex items-center justify-center gap-2">
              <Crown className="w-6 h-6" /> Total Prize Pool <Crown className="w-6 h-6" />
            </h2>
            <div className="flex items-center justify-center gap-8 text-lg">
              <span className="flex items-center gap-1 text-yellow-400 font-bold" data-testid="text-prize-coins">
                <Coins className="w-5 h-5" /> {totalPrizePool.coins.toLocaleString()} Coins
              </span>
              <span className="flex items-center gap-1 text-purple-400 font-bold" data-testid="text-prize-gems">
                <Gem className="w-5 h-5" /> {totalPrizePool.gems} Gems
              </span>
              <span className="flex items-center gap-1 text-cyan-400 font-bold" data-testid="text-prize-xp">
                <Zap className="w-5 h-5" /> {totalPrizePool.xp.toLocaleString()} XP
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-gray-400 mt-2">
              <span>🥇 1st: {GRAND_TOURNAMENT_PRIZES.first.coins} coins + {GRAND_TOURNAMENT_PRIZES.first.gems} gems + {GRAND_TOURNAMENT_PRIZES.first.xp} XP</span>
              <span>🥈 2nd: {GRAND_TOURNAMENT_PRIZES.second.coins} coins + {GRAND_TOURNAMENT_PRIZES.second.gems} gems + {GRAND_TOURNAMENT_PRIZES.second.xp} XP</span>
              <span>🥉 3rd: {GRAND_TOURNAMENT_PRIZES.third.coins} coins + {GRAND_TOURNAMENT_PRIZES.third.gems} gems + {GRAND_TOURNAMENT_PRIZES.third.xp} XP</span>
            </div>
          </div>
        </Card>

        <div className="space-y-2">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-400" /> Select Your District
          </h3>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
            {DISTRICTS.map(d => (
              <Button
                key={d.id}
                variant={userDistrict === d.id ? "default" : "outline"}
                className={`${userDistrict === d.id
                  ? `bg-gradient-to-r ${d.color} text-white border-0`
                  : "border-gray-600 text-gray-300 hover:text-white"
                }`}
                onClick={() => setSelectedDistrict(d.id)}
                data-testid={`button-district-${d.id}`}
              >
                <span className="mr-1">{d.emoji}</span> {d.name}
              </Button>
            ))}
          </div>
          {data?.userDistrict && (
            <p className="text-sm text-gray-500">Your district: {DISTRICTS.find(d => d.id === data.userDistrict)?.name || data.userDistrict}</p>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            variant={selectedScope === "individual" ? "default" : "outline"}
            className={selectedScope === "individual" ? "bg-blue-600 hover:bg-blue-700" : "border-gray-600 text-gray-300"}
            onClick={() => { setSelectedScope("individual"); setSelectedEvent(null); }}
            data-testid="button-scope-individual"
          >
            <User className="w-4 h-4 mr-2" /> Individual Events
          </Button>
          <Button
            variant={selectedScope === "team" ? "default" : "outline"}
            className={selectedScope === "team" ? "bg-green-600 hover:bg-green-700" : "border-gray-600 text-gray-300"}
            onClick={() => { setSelectedScope("team"); setSelectedEvent(null); }}
            data-testid="button-scope-team"
          >
            <Users className="w-4 h-4 mr-2" /> Team Events
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {events.map(event => {
            const Icon = EVENT_ICONS[event.id] || Trophy;
            const tournament = scopeTournaments.find(t => t.eventType === event.id);
            const participantCount = tournament?.participantCount || 0;
            const status = tournament?.status || "registration";
            const phase = tournament?.phase || "group";
            const myEntry = tournament?.entries?.find((e: GrandEntry) => e.userId === (user as any)?.id);

            return (
              <motion.div key={event.id} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Card
                  className="bg-gray-800/80 border-gray-700 hover:border-yellow-500/50 cursor-pointer p-5 space-y-3 transition-all"
                  onClick={() => setSelectedEvent(event.id)}
                  data-testid={`card-event-${event.id}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500/20 to-amber-500/20 flex items-center justify-center">
                        <Icon className="w-6 h-6 text-yellow-400" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white">{event.name}</h3>
                        <p className="text-sm text-gray-400">{event.description}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-500" />
                  </div>

                  <div className="flex items-center gap-4 text-sm">
                    <Badge variant="outline" className={`
                      ${status === "registration" ? "border-green-500 text-green-400" :
                        status === "active" ? "border-blue-500 text-blue-400" :
                        "border-gray-500 text-gray-400"}
                    `}>
                      {status === "registration" ? "Open" : status === "active" ? (phase === "knockout" ? "Knockout" : "Group Stage") : "Completed"}
                    </Badge>
                    <span className="text-gray-400 flex items-center gap-1">
                      <Users className="w-3 h-3" /> {participantCount} joined
                    </span>
                  </div>

                  {myEntry && (
                    <div className="bg-yellow-900/20 border border-yellow-500/20 rounded-lg p-2 text-sm">
                      <span className="text-yellow-400 font-medium">Your Record:</span>
                      <span className="text-gray-300 ml-2">
                        {myEntry.wins}W - {myEntry.draws}D - {myEntry.losses}L ({myEntry.points} pts)
                      </span>
                    </div>
                  )}
                </Card>
              </motion.div>
            );
          })}
        </div>

        <Card className="bg-gray-800/60 border-gray-700 p-5">
          <h3 className="font-bold text-white mb-3 flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-400" /> How It Works
          </h3>
          <div className="grid md:grid-cols-3 gap-4 text-sm text-gray-400">
            <div className="space-y-1">
              <p className="text-white font-medium">1. Group Stage (Round Robin)</p>
              <p>Play 5 rounds against other players in your district. Win = 3 pts, Draw = 1 pt, Loss = 0 pts. Top players advance!</p>
            </div>
            <div className="space-y-1">
              <p className="text-white font-medium">2. Knockout Stage</p>
              <p>Top players from groups face off in quarterfinals, semifinals, and the grand final!</p>
            </div>
            <div className="space-y-1">
              <p className="text-white font-medium">3. Massive Prizes</p>
              <p>Champions win 5,000 coins, 50 gems, 500 XP and the exclusive Grand Champion title!</p>
            </div>
          </div>
        </Card>

        <DistrictLeaderboard tournaments={districtTournaments} districtId={userDistrict} />
      </motion.div>
    </div>
  );
}

function EventDetailView({
  event,
  tournament,
  userEntry,
  isRegistered,
  onBack,
  onRegister,
  onSubmitScore,
  isRegistering,
  isSubmitting,
  userId,
}: {
  event: any;
  tournament: GrandTournamentData;
  userEntry: GrandEntry | undefined;
  isRegistered: boolean;
  onBack: () => void;
  onRegister: () => void;
  onSubmitScore: (score: number) => void;
  isRegistering: boolean;
  isSubmitting: boolean;
  userId: number;
}) {
  const Icon = EVENT_ICONS[event.id] || Trophy;
  const entries = tournament.entries || [];
  const sortedEntries = [...entries].sort((a, b) => b.points - a.points || b.totalScore - a.totalScore);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <Button variant="ghost" onClick={onBack} className="text-gray-400 hover:text-white" data-testid="button-back-events">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Events
        </Button>

        <Card className="bg-gradient-to-r from-yellow-900/30 to-amber-900/30 border-yellow-500/30 p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-500/20 to-amber-500/20 flex items-center justify-center">
              <Icon className="w-8 h-8 text-yellow-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white" data-testid="text-event-title">{event.name}</h2>
              <p className="text-gray-400">{event.description}</p>
              <div className="flex items-center gap-3 mt-2">
                <Badge variant="outline" className={`
                  ${tournament.status === "registration" ? "border-green-500 text-green-400" :
                    tournament.status === "active" ? "border-blue-500 text-blue-400" :
                    "border-gray-500 text-gray-400"}
                `}>
                  {tournament.status === "registration" ? "Registration Open" :
                   tournament.phase === "knockout" ? "Knockout Stage" :
                   tournament.status === "active" ? "Group Stage" : "Completed"}
                </Badge>
                <span className="text-gray-400 text-sm">{entries.length} participants</span>
              </div>
            </div>
          </div>
        </Card>

        {!isRegistered && tournament.status === "registration" && (
          <Card className="bg-green-900/20 border-green-500/30 p-6 text-center">
            <h3 className="text-xl font-bold text-green-400 mb-2">Join This Event!</h3>
            <p className="text-gray-400 mb-4">Register to compete in the round-robin group stage</p>
            <Button
              className="bg-green-600 hover:bg-green-700 text-white px-8"
              onClick={onRegister}
              disabled={isRegistering}
              data-testid="button-register-event"
            >
              {isRegistering ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Trophy className="w-4 h-4 mr-2" />}
              Register Now
            </Button>
          </Card>
        )}

        {isRegistered && userEntry && (
          <Card className="bg-blue-900/20 border-blue-500/30 p-6">
            <h3 className="text-lg font-bold text-blue-400 mb-3 flex items-center gap-2">
              <Star className="w-5 h-5" /> Your Progress
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <StatBox label="Matches" value={`${userEntry.matchesPlayed}/${tournament.totalGroupRounds}`} />
              <StatBox label="Wins" value={String(userEntry.wins)} color="text-green-400" />
              <StatBox label="Draws" value={String(userEntry.draws)} color="text-yellow-400" />
              <StatBox label="Losses" value={String(userEntry.losses)} color="text-red-400" />
              <StatBox label="Points" value={String(userEntry.points)} color="text-cyan-400" />
            </div>
            <div className="mt-3 text-sm text-gray-400">
              Total Score: {userEntry.totalScore} | Avg Score: {userEntry.matchesPlayed > 0 ? Math.round(userEntry.totalScore / userEntry.matchesPlayed) : 0}
            </div>
          </Card>
        )}

        {isRegistered && tournament.status !== "completed" && userEntry && userEntry.matchesPlayed < tournament.totalGroupRounds && (
          <Card className="bg-purple-900/20 border-purple-500/30 p-6 text-center">
            <h3 className="text-lg font-bold text-purple-400 mb-2">Play a Match!</h3>
            <p className="text-gray-400 mb-4 text-sm">
              Round {userEntry.matchesPlayed + 1} of {tournament.totalGroupRounds} - Answer science questions to score!
            </p>
            <QuickPlayMatch onSubmit={onSubmitScore} isSubmitting={isSubmitting} gameMode={event.gameMode} />
          </Card>
        )}

        {isRegistered && userEntry && userEntry.matchesPlayed >= tournament.totalGroupRounds && tournament.phase === "group" && (
          <Card className="bg-amber-900/20 border-amber-500/30 p-4 text-center">
            <p className="text-amber-400 font-medium">All group matches completed! Waiting for other players to finish...</p>
          </Card>
        )}

        {tournament.phase === "knockout" && tournament.knockoutBracket && (tournament.knockoutBracket as any[]).length > 0 && (
          <KnockoutBracket bracket={tournament.knockoutBracket as any[]} />
        )}

        <Card className="bg-gray-800/60 border-gray-700 p-5">
          <h3 className="font-bold text-white mb-3 flex items-center gap-2">
            <Medal className="w-5 h-5 text-yellow-400" /> Standings
          </h3>
          {sortedEntries.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No participants yet. Be the first to register!</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-700">
                    <th className="text-left py-2 px-2">#</th>
                    <th className="text-left py-2 px-2">Player</th>
                    <th className="text-center py-2 px-1">P</th>
                    <th className="text-center py-2 px-1">W</th>
                    <th className="text-center py-2 px-1">D</th>
                    <th className="text-center py-2 px-1">L</th>
                    <th className="text-center py-2 px-1">Pts</th>
                    <th className="text-center py-2 px-1">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedEntries.map((entry, idx) => (
                    <tr
                      key={entry.id}
                      className={`border-b border-gray-700/50 ${entry.userId === userId ? "bg-blue-900/20" : ""} ${entry.eliminated ? "opacity-50" : ""}`}
                      data-testid={`row-standing-${entry.id}`}
                    >
                      <td className="py-2 px-2">
                        {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : idx + 1}
                      </td>
                      <td className="py-2 px-2 font-medium text-white">
                        {entry.username}
                        {entry.eliminated && <span className="text-red-400 text-xs ml-1">(eliminated)</span>}
                        {entry.userId === userId && <span className="text-blue-400 text-xs ml-1">(you)</span>}
                      </td>
                      <td className="text-center py-2 px-1 text-gray-400">{entry.matchesPlayed}</td>
                      <td className="text-center py-2 px-1 text-green-400">{entry.wins}</td>
                      <td className="text-center py-2 px-1 text-yellow-400">{entry.draws}</td>
                      <td className="text-center py-2 px-1 text-red-400">{entry.losses}</td>
                      <td className="text-center py-2 px-1 text-cyan-400 font-bold">{entry.points}</td>
                      <td className="text-center py-2 px-1 text-gray-300">{entry.totalScore}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card className="bg-gray-800/40 border-gray-700 p-4">
          <h3 className="font-bold text-white mb-2 flex items-center gap-2">
            <Award className="w-5 h-5 text-yellow-400" /> Prizes for This Event
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <PrizeCard rank="1st" prize={GRAND_TOURNAMENT_PRIZES.first} emoji="🥇" />
            <PrizeCard rank="2nd" prize={GRAND_TOURNAMENT_PRIZES.second} emoji="🥈" />
            <PrizeCard rank="3rd" prize={GRAND_TOURNAMENT_PRIZES.third} emoji="🥉" />
            <PrizeCard rank="Participation" prize={GRAND_TOURNAMENT_PRIZES.participation} emoji="🎗️" />
          </div>
        </Card>
      </div>
    </div>
  );
}

function StatBox({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="bg-gray-800/50 rounded-lg p-3 text-center">
      <div className={`text-2xl font-bold ${color || "text-white"}`}>{value}</div>
      <div className="text-xs text-gray-400">{label}</div>
    </div>
  );
}

function PrizeCard({ rank, prize, emoji }: { rank: string; prize: any; emoji: string }) {
  return (
    <div className="bg-gray-900/50 rounded-lg p-3 text-center border border-gray-700">
      <div className="text-xl mb-1">{emoji}</div>
      <div className="font-bold text-white text-sm">{rank}</div>
      <div className="text-yellow-400 text-xs">{prize.coins} coins</div>
      {prize.gems > 0 && <div className="text-purple-400 text-xs">{prize.gems} gems</div>}
      <div className="text-cyan-400 text-xs">{prize.xp} XP</div>
      {prize.title && <div className="text-amber-300 text-xs mt-1">"{prize.title}"</div>}
    </div>
  );
}

function KnockoutBracket({ bracket }: { bracket: any[] }) {
  return (
    <Card className="bg-gray-800/60 border-gray-700 p-5">
      <h3 className="font-bold text-white mb-4 flex items-center gap-2">
        <Swords className="w-5 h-5 text-red-400" /> Knockout Bracket
      </h3>
      <div className="space-y-3">
        {bracket.map((match: any, idx: number) => (
          <div key={idx} className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
            <div className="text-xs text-gray-500 mb-2 uppercase font-medium">{match.round} - Match {match.match}</div>
            <div className="flex items-center justify-between">
              <div className={`flex items-center gap-2 ${match.winner === match.player1?.entryId ? "text-green-400 font-bold" : "text-white"}`}>
                <User className="w-4 h-4" />
                {match.player1?.name || "TBD"}
                <span className="text-gray-400 text-sm ml-1">{match.player1?.score || 0}</span>
              </div>
              <span className="text-gray-500 font-bold text-sm">VS</span>
              <div className={`flex items-center gap-2 ${match.winner === match.player2?.entryId ? "text-green-400 font-bold" : "text-white"}`}>
                <span className="text-gray-400 text-sm mr-1">{match.player2?.score || 0}</span>
                {match.player2?.name || "TBD"}
                <User className="w-4 h-4" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

const QUICK_QUESTIONS = [
  { q: "What is the powerhouse of the cell?", opts: ["Nucleus", "Mitochondria", "Ribosome", "Membrane"], ans: 1 },
  { q: "What planet is closest to the Sun?", opts: ["Venus", "Earth", "Mercury", "Mars"], ans: 2 },
  { q: "What gas do plants absorb?", opts: ["O₂", "N₂", "CO₂", "H₂"], ans: 2 },
  { q: "Chemical symbol for water?", opts: ["O₂", "H₂O", "CO₂", "NaCl"], ans: 1 },
  { q: "What force pulls objects to Earth?", opts: ["Magnetism", "Friction", "Gravity", "Inertia"], ans: 2 },
  { q: "Largest organ in the human body?", opts: ["Heart", "Brain", "Liver", "Skin"], ans: 3 },
  { q: "How many bones in an adult human?", opts: ["106", "206", "306", "406"], ans: 1 },
  { q: "Rock formed from cooled lava?", opts: ["Sedimentary", "Metamorphic", "Igneous", "Limestone"], ans: 2 },
  { q: "What element has atomic number 1?", opts: ["Helium", "Oxygen", "Hydrogen", "Carbon"], ans: 2 },
  { q: "Speed of light approximately?", opts: ["300,000 km/s", "150,000 km/s", "500,000 km/s", "1,000 km/s"], ans: 0 },
  { q: "What is the hardest natural substance?", opts: ["Gold", "Iron", "Diamond", "Platinum"], ans: 2 },
  { q: "What gas makes up most of Earth's atmosphere?", opts: ["Oxygen", "Nitrogen", "CO₂", "Argon"], ans: 1 },
];

function QuickPlayMatch({ onSubmit, isSubmitting, gameMode }: { onSubmit: (score: number) => void; isSubmitting: boolean; gameMode: string }) {
  const [playing, setPlaying] = useState(false);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [questions] = useState(() => [...QUICK_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 5));
  const [answered, setAnswered] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(gameMode === "speed-round" ? 10 : 20);
  const [finished, setFinished] = useState(false);

  const currentQ = questions[questionIdx];

  const handleAnswer = (idx: number) => {
    if (answered !== null) return;
    setAnswered(idx);
    const correct = idx === currentQ.ans;
    if (correct) {
      const basePoints = gameMode === "speed-round" ? 25 : 15;
      const comboBonus = Math.min(combo, 3) * 5;
      setScore(s => s + basePoints + comboBonus);
      setCombo(c => c + 1);
    } else {
      setCombo(0);
      if (gameMode === "survival") {
        setTimeout(() => {
          setFinished(true);
        }, 800);
        return;
      }
    }
    setTimeout(() => {
      if (questionIdx + 1 >= questions.length) {
        setFinished(true);
      } else {
        setQuestionIdx(i => i + 1);
        setAnswered(null);
        setTimeLeft(gameMode === "speed-round" ? 10 : 20);
      }
    }, 800);
  };

  if (finished) {
    return (
      <div className="space-y-3">
        <p className="text-2xl font-bold text-white">Match Complete!</p>
        <p className="text-yellow-400 text-lg">Score: {score} points</p>
        <Button
          className="bg-yellow-600 hover:bg-yellow-700 text-white"
          onClick={() => onSubmit(score)}
          disabled={isSubmitting}
          data-testid="button-submit-score"
        >
          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Trophy className="w-4 h-4 mr-2" />}
          Submit Score
        </Button>
      </div>
    );
  }

  if (!playing) {
    return (
      <Button
        className="bg-purple-600 hover:bg-purple-700 text-white px-8"
        onClick={() => setPlaying(true)}
        data-testid="button-start-match"
      >
        <Flame className="w-4 h-4 mr-2" /> Start Match
      </Button>
    );
  }

  return (
    <div className="space-y-4 text-left">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-400">Question {questionIdx + 1}/{questions.length}</span>
        <span className="text-yellow-400 font-bold">Score: {score}</span>
        {combo > 1 && <span className="text-orange-400 font-bold">🔥 x{combo} Combo!</span>}
      </div>
      <p className="text-white font-medium text-lg">{currentQ.q}</p>
      <div className="grid grid-cols-2 gap-2">
        {currentQ.opts.map((opt, idx) => (
          <Button
            key={idx}
            variant="outline"
            className={`text-left justify-start py-3 ${
              answered !== null
                ? idx === currentQ.ans
                  ? "bg-green-600/30 border-green-500 text-green-300"
                  : idx === answered
                    ? "bg-red-600/30 border-red-500 text-red-300"
                    : "border-gray-700 text-gray-500"
                : "border-gray-600 text-white hover:bg-gray-700"
            }`}
            onClick={() => handleAnswer(idx)}
            disabled={answered !== null}
            data-testid={`button-answer-${idx}`}
          >
            {opt}
          </Button>
        ))}
      </div>
    </div>
  );
}

function DistrictLeaderboard({ tournaments, districtId }: { tournaments: GrandTournamentData[]; districtId: string }) {
  const playerScores: Record<string, { username: string; totalPoints: number; totalWins: number; events: number }> = {};

  for (const t of tournaments) {
    for (const entry of (t.entries || [])) {
      if (!playerScores[entry.username]) {
        playerScores[entry.username] = { username: entry.username, totalPoints: 0, totalWins: 0, events: 0 };
      }
      playerScores[entry.username].totalPoints += entry.points;
      playerScores[entry.username].totalWins += entry.wins;
      playerScores[entry.username].events++;
    }
  }

  const sorted = Object.values(playerScores).sort((a, b) => b.totalPoints - a.totalPoints || b.totalWins - a.totalWins);
  const district = DISTRICTS.find(d => d.id === districtId);

  if (sorted.length === 0) return null;

  return (
    <Card className="bg-gray-800/60 border-gray-700 p-5">
      <h3 className="font-bold text-white mb-3 flex items-center gap-2">
        <Crown className="w-5 h-5 text-yellow-400" /> {district?.emoji} {district?.name} District Leaderboard
      </h3>
      <div className="space-y-2">
        {sorted.slice(0, 10).map((player, idx) => (
          <div key={player.username} className="flex items-center justify-between bg-gray-900/30 rounded-lg px-3 py-2" data-testid={`row-leader-${idx}`}>
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold w-8 text-center">
                {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`}
              </span>
              <span className="text-white font-medium">{player.username}</span>
              <span className="text-gray-500 text-xs">{player.events} events</span>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-green-400">{player.totalWins}W</span>
              <span className="text-cyan-400 font-bold">{player.totalPoints} pts</span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
