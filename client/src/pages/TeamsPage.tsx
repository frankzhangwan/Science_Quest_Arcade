import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Users, Star, Award, Crown, Loader2, Plus, LogOut, UserMinus,
  ArrowLeft, Coins, Copy, Check, Link2, Trophy, Zap, MessageCircle, Send
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { useState, useEffect, useRef } from "react";

interface Team {
  id: number;
  name: string;
  inviteCode: string;
  leaderId: number;
  leaderName: string;
  memberCount: number;
  totalXP: number;
  totalCoins: number;
  totalBadges: number;
  createdAt: string;
}

interface TeamMember {
  id: number;
  username: string;
  xp: number;
  level: number;
  coins: number;
  badges: string[];
  avatarId: string;
}

export default function TeamsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [creating, setCreating] = useState(false);
  const [viewingTeam, setViewingTeam] = useState<number | null>(null);
  const [newName, setNewName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<"my-team" | "leaderboard" | "join">("my-team");

  const urlParams = new URLSearchParams(window.location.search);
  const inviteFromUrl = urlParams.get("invite");

  useEffect(() => {
    if (inviteFromUrl) {
      setJoinCode(inviteFromUrl);
      setTab("join");
    }
  }, [inviteFromUrl]);

  const userTeamId = (user as any)?.teamId;

  const { data: allTeams = [], isLoading } = useQuery<Team[]>({
    queryKey: ["/api/teams"],
  });

  const { data: teamDetail, isLoading: detailLoading } = useQuery<{ team: Team; members: TeamMember[] }>({
    queryKey: ["/api/teams", viewingTeam],
    enabled: viewingTeam !== null,
  });

  const { data: myTeamDetail } = useQuery<{ team: Team; members: TeamMember[] }>({
    queryKey: ["/api/teams", userTeamId],
    enabled: !!userTeamId,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/teams", { name: newName });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/teams"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({ title: "Team Created!", description: `${newName} is ready! Share the invite link with friends.` });
      setCreating(false);
      setNewName("");
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const joinMutation = useMutation({
    mutationFn: async (code: string) => {
      const res = await apiRequest("POST", `/api/teams/join/${code}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/teams"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({ title: "Joined Team!", description: "Welcome to the team!" });
      setJoinCode("");
      setTab("my-team");
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const leaveMutation = useMutation({
    mutationFn: async (teamId: number) => {
      const res = await apiRequest("POST", `/api/teams/${teamId}/leave`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/teams"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({ title: "Left Team", description: "You have left the team." });
      setViewingTeam(null);
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const kickMutation = useMutation({
    mutationFn: async ({ teamId, userId }: { teamId: number; userId: number }) => {
      const res = await apiRequest("POST", `/api/teams/${teamId}/kick`, { userId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/teams"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({ title: "Member Kicked" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const copyInviteLink = (code: string) => {
    const url = `${window.location.origin}/teams?invite=${code}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast({ title: "Link Copied!", description: "Share this link with friends to invite them!" });
    setTimeout(() => setCopied(false), 2000);
  };

  const [chatMsg, setChatMsg] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { data: chatMessages = [] } = useQuery<{ id: number; username: string; content: string; createdAt: string; userId: number }[]>({
    queryKey: ["/api/chat/team", viewingTeam || userTeamId],
    enabled: (viewingTeam !== null || !!userTeamId) && (user as any)?.teamId === (viewingTeam || userTeamId),
    refetchInterval: 5000,
  });

  const sendChatMutation = useMutation({
    mutationFn: async (content: string) => {
      const teamId = viewingTeam || userTeamId;
      const res = await apiRequest("POST", `/api/chat/team/${teamId}`, { content });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/team", viewingTeam || userTeamId] });
      setChatMsg("");
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  if (viewingTeam && teamDetail) {
    const { team, members } = teamDetail;
    const isLeader = team.leaderId === (user as any)?.id;
    const isMember = (user as any)?.teamId === team.id;

    return (
      <div className="max-w-2xl mx-auto p-4 space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setViewingTeam(null)} className="gap-1" data-testid="button-back-teams">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>

        <Card className="p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold" data-testid="text-team-name">{team.name}</h2>
              <p className="text-xs text-muted-foreground">Led by {team.leaderName} · {team.memberCount}/5 members</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="bg-muted/50 rounded-lg p-2 text-center">
              <Zap className="w-4 h-4 mx-auto text-purple-400 mb-0.5" />
              <p className="text-sm font-bold">{team.totalXP.toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground">Team XP</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-2 text-center">
              <Coins className="w-4 h-4 mx-auto text-yellow-500 mb-0.5" />
              <p className="text-sm font-bold">{team.totalCoins.toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground">Team Coins</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-2 text-center">
              <Award className="w-4 h-4 mx-auto text-emerald-500 mb-0.5" />
              <p className="text-sm font-bold">{team.totalBadges}</p>
              <p className="text-[10px] text-muted-foreground">Team Badges</p>
            </div>
          </div>

          {isMember && (
            <div className="bg-muted/30 rounded-lg p-3 mb-4">
              <p className="text-xs font-bold mb-1.5 flex items-center gap-1"><Link2 className="w-3 h-3" /> Invite Link</p>
              <div className="flex gap-2">
                <Input
                  readOnly
                  value={`${window.location.origin}/teams?invite=${team.inviteCode}`}
                  className="text-xs h-8"
                  data-testid="input-invite-link"
                />
                <Button size="sm" variant="outline" className="h-8 gap-1 shrink-0" onClick={() => copyInviteLink(team.inviteCode)} data-testid="button-copy-invite">
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? "Copied!" : "Copy"}
                </Button>
              </div>
            </div>
          )}

          <h3 className="text-sm font-bold mb-2">Members ({members.length}/5)</h3>
          <div className="space-y-2">
            {members.map((m) => (
              <div key={m.id} className="flex items-center gap-2 bg-muted/30 rounded-lg p-2" data-testid={`member-${m.id}`}>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <p className="text-xs font-bold truncate">{m.username}</p>
                    {m.id === team.leaderId && <Crown className="w-3 h-3 text-yellow-500 shrink-0" />}
                  </div>
                  <p className="text-[10px] text-muted-foreground">Lv.{m.level} · {m.xp.toLocaleString()} XP · {(m.badges || []).length} badges</p>
                </div>
                {isLeader && m.id !== team.leaderId && (
                  <Button size="sm" variant="ghost" className="h-7 px-2 text-red-500 text-xs" onClick={() => kickMutation.mutate({ teamId: team.id, userId: m.id })} data-testid={`button-kick-${m.id}`}>
                    <UserMinus className="w-3 h-3" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          {isMember && (
            <Button variant="outline" size="sm" className="w-full mt-4 text-red-500 gap-1" onClick={() => leaveMutation.mutate(team.id)} data-testid="button-leave-team">
              <LogOut className="w-3.5 h-3.5" /> Leave Team
            </Button>
          )}

          {!isMember && !userTeamId && team.memberCount < 5 && (
            <Button size="sm" className="w-full mt-4 gap-1" onClick={() => joinMutation.mutate(team.inviteCode)} data-testid="button-join-team">
              <Plus className="w-3.5 h-3.5" /> Join Team
            </Button>
          )}
        </Card>

        {isMember && (
          <Card className="p-4">
            <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-blue-500" /> Team Chat
            </h3>
            <div className="h-64 overflow-y-auto bg-muted/30 rounded-lg p-3 mb-3 space-y-2" data-testid="chat-messages-team">
              {chatMessages.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-8">No messages yet. Say hello to your team!</p>
              )}
              {chatMessages.map((msg) => (
                <div key={msg.id} className={`flex flex-col ${msg.userId === (user as any)?.id ? "items-end" : "items-start"}`} data-testid={`chat-msg-${msg.id}`}>
                  <div className={`max-w-[80%] rounded-xl px-3 py-2 ${msg.userId === (user as any)?.id ? "bg-blue-500 text-white" : "bg-muted"}`}>
                    <p className={`text-[10px] font-bold mb-0.5 ${msg.userId === (user as any)?.id ? "text-blue-200" : "text-muted-foreground"}`}>{msg.username}</p>
                    <p className="text-sm break-words">{msg.content}</p>
                  </div>
                  <p className="text-[9px] text-muted-foreground mt-0.5 px-1">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <div className="flex gap-2">
              <Input
                value={chatMsg}
                onChange={(e) => setChatMsg(e.target.value)}
                placeholder="Type a message..."
                maxLength={500}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && chatMsg.trim()) {
                    sendChatMutation.mutate(chatMsg.trim());
                  }
                }}
                data-testid="input-chat-team"
              />
              <Button
                size="sm"
                onClick={() => chatMsg.trim() && sendChatMutation.mutate(chatMsg.trim())}
                disabled={!chatMsg.trim() || sendChatMutation.isPending}
                className="shrink-0"
                data-testid="button-send-chat-team"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Users className="w-6 h-6 text-blue-500" />
        <h1 className="text-2xl font-bold" data-testid="text-teams-title">Teams</h1>
      </div>

      <Card className="p-4 mb-2 bg-gradient-to-r from-blue-500/5 to-cyan-500/5 border-blue-500/20">
        <p className="text-sm text-muted-foreground">
          <span className="font-bold text-foreground">Teams</span> are small squads of up to 5 friends. Teams are invite-only — share your unique invite link to let friends join. Work together as a tight-knit group and climb the team leaderboard with your combined XP and badges!
        </p>
      </Card>

      <div className="flex gap-1">
        {(["my-team", "leaderboard", "join"] as const).map((t) => (
          <Button key={t} variant={tab === t ? "default" : "ghost"} size="sm" className="text-xs font-bold capitalize" onClick={() => setTab(t)} data-testid={`button-tab-${t}`}>
            {t === "my-team" ? "My Team" : t === "leaderboard" ? "Leaderboard" : "Join Team"}
          </Button>
        ))}
      </div>

      {tab === "my-team" && (
        <div className="space-y-4">
          {userTeamId && myTeamDetail ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="p-4 cursor-pointer hover:bg-muted/30 transition-colors" onClick={() => setViewingTeam(userTeamId)} data-testid="card-my-team">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-bold">{myTeamDetail.team.name}</h3>
                    <p className="text-[10px] text-muted-foreground">{myTeamDetail.team.memberCount}/5 members · {myTeamDetail.team.totalXP.toLocaleString()} XP</p>
                  </div>
                  <Badge variant="secondary" className="text-[10px]">
                    {myTeamDetail.team.leaderId === (user as any)?.id ? "Leader" : "Member"}
                  </Badge>
                </div>

                <div className="mt-3 bg-muted/30 rounded-lg p-2">
                  <p className="text-xs font-bold mb-1 flex items-center gap-1"><Link2 className="w-3 h-3" /> Invite Link</p>
                  <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                    <Input readOnly value={`${window.location.origin}/teams?invite=${myTeamDetail.team.inviteCode}`} className="text-[10px] h-7" />
                    <Button size="sm" variant="outline" className="h-7 gap-1 shrink-0 text-[10px]" onClick={() => copyInviteLink(myTeamDetail.team.inviteCode)} data-testid="button-copy-invite-quick">
                      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />} {copied ? "Copied!" : "Copy"}
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ) : (
            <Card className="p-6 text-center space-y-3">
              <Users className="w-10 h-10 mx-auto text-muted-foreground" />
              <h3 className="text-sm font-bold">You're not on a team yet!</h3>
              <p className="text-xs text-muted-foreground">Create a team or join one with an invite link.</p>
              <div className="flex gap-2 justify-center">
                <Button size="sm" className="gap-1" onClick={() => setCreating(true)} data-testid="button-create-team">
                  <Plus className="w-3.5 h-3.5" /> Create Team
                </Button>
                <Button size="sm" variant="outline" className="gap-1" onClick={() => setTab("join")} data-testid="button-go-join">
                  <Link2 className="w-3.5 h-3.5" /> Join Team
                </Button>
              </div>
            </Card>
          )}

          {creating && (
            <Card className="p-4 space-y-3">
              <h3 className="text-sm font-bold">Create a Team</h3>
              <Input placeholder="Team name (2-24 characters)" value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={24} data-testid="input-team-name" />
              <div className="flex gap-2">
                <Button size="sm" onClick={() => createMutation.mutate()} disabled={createMutation.isPending || newName.length < 2} data-testid="button-confirm-create">
                  {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create"}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setCreating(false)}>Cancel</Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === "join" && (
        <Card className="p-4 space-y-3">
          <h3 className="text-sm font-bold flex items-center gap-1"><Link2 className="w-4 h-4" /> Join with Invite Code</h3>
          <p className="text-xs text-muted-foreground">Paste an invite code or link from a friend to join their team.</p>
          <div className="flex gap-2">
            <Input
              placeholder="Enter invite code..."
              value={joinCode}
              onChange={(e) => {
                const val = e.target.value;
                const match = val.match(/invite=([A-Z0-9]+)/i);
                setJoinCode(match ? match[1] : val.trim());
              }}
              data-testid="input-join-code"
            />
            <Button size="sm" onClick={() => joinMutation.mutate(joinCode)} disabled={joinMutation.isPending || !joinCode} data-testid="button-join-code">
              {joinMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Join"}
            </Button>
          </div>
          {userTeamId && <p className="text-xs text-amber-500 font-semibold">You need to leave your current team before joining another one.</p>}
        </Card>
      )}

      {tab === "leaderboard" && (
        <div className="space-y-2">
          <h3 className="text-sm font-bold flex items-center gap-1"><Trophy className="w-4 h-4 text-yellow-500" /> Team Leaderboard</h3>
          {isLoading ? (
            <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin" /></div>
          ) : allTeams.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center p-4">No teams yet. Be the first to create one!</p>
          ) : (
            allTeams.map((team, i) => (
              <motion.div key={team.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card
                  className="p-3 cursor-pointer hover:bg-muted/30 transition-colors"
                  onClick={() => setViewingTeam(team.id)}
                  data-testid={`card-team-${team.id}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${
                      i === 0 ? "bg-yellow-500 text-white" : i === 1 ? "bg-gray-400 text-white" : i === 2 ? "bg-amber-700 text-white" : "bg-muted text-muted-foreground"
                    }`}>
                      #{i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate">{team.name}</p>
                      <p className="text-[10px] text-muted-foreground">{team.memberCount}/5 · Led by {team.leaderName}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-purple-500">{team.totalXP.toLocaleString()} XP</p>
                      <p className="text-[10px] text-muted-foreground">{team.totalBadges} badges</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
