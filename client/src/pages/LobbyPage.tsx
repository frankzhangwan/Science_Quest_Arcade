import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users, Gamepad2, Swords, Search, Zap, Bot, Crown, X, ArrowLeft,
  Wifi, WifiOff, Loader2
} from "lucide-react";
import { GAME_MODES } from "@/lib/gameData";
import { useAuth } from "@/hooks/use-auth";
import { motion, AnimatePresence } from "framer-motion";
import GamePlayer from "@/components/GamePlayer";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface LobbyPlayer {
  id: number;
  username: string;
  status: "idle" | "queued" | "in_game";
}

interface ChallengeInfo {
  from: { id: number; username: string };
  gameId: string;
}

export default function LobbyPage() {
  const { user } = useAuth();
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [players, setPlayers] = useState<LobbyPlayer[]>([]);
  const [myStatus, setMyStatus] = useState<"idle" | "queued" | "in_game">("idle");
  const [selectedGameId, setSelectedGameId] = useState("gravity-dash");
  const [challenge, setChallenge] = useState<ChallengeInfo | null>(null);
  const [match, setMatch] = useState<{ roomId: string; gameId: string; opponent: { id: number; username: string }; isBot?: boolean } | null>(null);
  const [gameResults, setGameResults] = useState<{ players: { id: number; username: string; score: number }[] } | null>(null);
  const [playingGame, setPlayingGame] = useState<string | null>(null);
  const [botScore, setBotScore] = useState(0);

  const connect = useCallback(() => {
    if (!user) return;
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      ws.send(JSON.stringify({ type: "join_lobby", userId: user.id, username: user.username }));
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);

      if (msg.type === "lobby_update") {
        setPlayers(msg.players.filter((p: LobbyPlayer) => p.id !== user.id));
      }

      if (msg.type === "queued") {
        setMyStatus("queued");
      }

      if (msg.type === "match_found") {
        setMyStatus("in_game");
        setMatch(msg);
        setPlayingGame(msg.gameId);
        setBotScore(0);
      }

      if (msg.type === "bot_score_update") {
        setBotScore(msg.botScore);
      }

      if (msg.type === "challenge_received") {
        setChallenge({ from: msg.from, gameId: msg.gameId });
      }

      if (msg.type === "challenge_declined") {
        setChallenge(null);
      }

      if (msg.type === "game_results") {
        setGameResults(msg);
        setMyStatus("idle");
        setPlayingGame(null);
      }

      if (msg.type === "opponent_left") {
        setMyStatus("idle");
        setMatch(null);
        setPlayingGame(null);
      }
    };

    ws.onclose = () => {
      setConnected(false);
      setTimeout(connect, 3000);
    };
  }, [user]);

  useEffect(() => {
    connect();
    return () => { wsRef.current?.close(); };
  }, [connect]);

  const joinQueue = () => {
    wsRef.current?.send(JSON.stringify({ type: "queue", gameId: selectedGameId }));
    setMyStatus("queued");
  };

  const cancelQueue = () => {
    wsRef.current?.send(JSON.stringify({ type: "cancel_queue" }));
    setMyStatus("idle");
  };

  const challengePlayer = (targetId: number) => {
    wsRef.current?.send(JSON.stringify({ type: "challenge", targetId, gameId: selectedGameId }));
  };

  const acceptChallenge = () => {
    if (!challenge) return;
    wsRef.current?.send(JSON.stringify({
      type: "accept_challenge",
      challengerId: challenge.from.id,
      gameId: challenge.gameId,
    }));
    setChallenge(null);
  };

  const declineChallenge = () => {
    if (!challenge) return;
    wsRef.current?.send(JSON.stringify({
      type: "decline_challenge",
      challengerId: challenge.from.id,
    }));
    setChallenge(null);
  };

  const submitScore = async (score: number, won: boolean) => {
    if (match) {
      wsRef.current?.send(JSON.stringify({
        type: "game_score",
        roomId: match.roomId,
        score,
      }));
    }

    try {
      const gemUpgradesDisabled = localStorage.getItem("cosmetic-gem-upgrades") === "false";
      await apiRequest("POST", "/api/game/result", {
        gameId: selectedGameId,
        score,
        won,
        gemUpgradesDisabled,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
    } catch {}
  };

  if (playingGame && match && !gameResults) {
    const game = GAME_MODES.find((g) => g.id === playingGame);
    if (game) {
      return (
        <div className="min-h-screen">
          <div className="max-w-4xl mx-auto px-4 py-2">
            <Card className="p-3 mb-4 flex items-center justify-between bg-gradient-to-r from-purple-500/10 to-blue-500/10 border-purple-500/20">
              <div className="flex items-center gap-2">
                <Swords className="w-5 h-5 text-purple-500" />
                <span className="font-bold text-sm">VS {match.opponent.username}</span>
                {match.isBot && <Badge variant="secondary" className="text-xs"><Bot className="w-3 h-3 mr-1" /> Bot</Badge>}
              </div>
              {match.isBot && (
                <Badge variant="outline" className="font-bold text-sm gap-1.5">
                  <Bot className="w-4 h-4 text-orange-500" /> {botScore} pts
                </Badge>
              )}
            </Card>
          </div>
          <GamePlayer
            game={game}
            onBack={() => {
              wsRef.current?.send(JSON.stringify({ type: "leave_room", roomId: match.roomId }));
              setMatch(null);
              setPlayingGame(null);
              setMyStatus("idle");
            }}
            onComplete={(score, won) => submitScore(score, won)}
          />
        </div>
      );
    }
  }

  if (gameResults) {
    const myResult = gameResults.players.find((p) => p.id === user?.id);
    const opponentResult = gameResults.players.find((p) => p.id !== user?.id);
    const won = myResult && opponentResult ? myResult.score > opponentResult.score : false;

    return (
      <div className="min-h-screen max-w-4xl mx-auto px-4 py-8 flex items-center justify-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <Card className="p-8 max-w-md mx-auto text-center border-border">
            {won ? <Crown className="w-16 h-16 text-yellow-500 mx-auto mb-4" /> : <Swords className="w-16 h-16 text-blue-500 mx-auto mb-4" />}
            <h2 className="text-2xl font-black mb-6">{won ? "You Won!" : "Good Fight!"}</h2>

            <div className="grid grid-cols-2 gap-4 mb-6">
              {gameResults.players.map((p) => (
                <div key={p.id} className={`p-4 rounded-lg ${p.id === user?.id ? "bg-purple-500/10 border border-purple-500/30" : "bg-muted"}`}>
                  <p className="font-bold text-sm">{p.username}</p>
                  <p className="text-3xl font-black">{p.score}</p>
                </div>
              ))}
            </div>

            <Button onClick={() => { setGameResults(null); setMatch(null); }} className="font-bold gap-2" data-testid="button-back-lobby">
              <ArrowLeft className="w-4 h-4" /> Back to Lobby
            </Button>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-3xl font-black flex items-center gap-3">
          <Users className="w-8 h-8 text-purple-500" /> Multiplayer Lobby
        </h1>
        <Badge variant={connected ? "default" : "destructive"} className="font-bold">
          {connected ? <><Wifi className="w-3 h-3 mr-1" /> Online</> : <><WifiOff className="w-3 h-3 mr-1" /> Offline</>}
        </Badge>
      </div>

      {challenge && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-4 mb-6 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-yellow-500/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Swords className="w-5 h-5 text-yellow-500" />
                <span className="font-bold">{challenge.from.username} challenges you!</span>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={acceptChallenge} className="font-bold gap-1" data-testid="button-accept-challenge">
                  Accept
                </Button>
                <Button size="sm" variant="outline" onClick={declineChallenge} data-testid="button-decline-challenge">
                  Decline
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <Card className="p-5 border-border">
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <Gamepad2 className="w-4 h-4" /> Select Game
            </h3>
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {GAME_MODES.filter((g) => !g.isSecret).map((game) => (
                <button
                  key={game.id}
                  className={`w-full text-left p-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedGameId === game.id ? "bg-purple-500/20 text-purple-500" : "hover:bg-muted"
                  }`}
                  onClick={() => setSelectedGameId(game.id)}
                  data-testid={`select-game-${game.id}`}
                >
                  {game.name}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-2">
              {myStatus === "idle" && (
                <Button onClick={joinQueue} className="w-full font-bold gap-2" data-testid="button-find-match">
                  <Search className="w-4 h-4" /> Find Match
                </Button>
              )}
              {myStatus === "queued" && (
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm font-bold">Searching...</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">Bot fills in after 5 seconds</p>
                  <Button variant="outline" onClick={cancelQueue} className="font-bold text-sm" data-testid="button-cancel-queue">
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card className="p-5 border-border">
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <Users className="w-4 h-4" /> Online Players ({players.length})
            </h3>

            {players.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground font-medium">No other players online right now</p>
                <p className="text-sm text-muted-foreground mt-1">Use "Find Match" to play against a bot!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {players.map((player) => (
                  <div key={player.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-xs font-bold">
                        {player.username[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-sm">{player.username}</p>
                        <Badge variant={player.status === "idle" ? "default" : "secondary"} className="text-[10px]">
                          {player.status === "idle" ? "Available" : player.status === "queued" ? "Searching" : "In Game"}
                        </Badge>
                      </div>
                    </div>
                    {player.status === "idle" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="font-bold gap-1"
                        onClick={() => challengePlayer(player.id)}
                        data-testid={`button-challenge-${player.id}`}
                      >
                        <Swords className="w-3 h-3" /> Challenge
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
