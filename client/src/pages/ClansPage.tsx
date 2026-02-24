import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Shield, Users, Star, Gem, Award, Crown, Loader2,
  Plus, LogOut, UserMinus, ArrowLeft, Coins, MessageCircle, Send
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { useState, useRef, useEffect } from "react";

interface Clan {
  id: number;
  name: string;
  tag: string;
  description: string;
  leaderId: number;
  leaderName: string;
  icon: string;
  color: string;
  memberCount: number;
  totalXP: number;
  totalCoins: number;
  totalGems: number;
  totalBadges: number;
  createdAt: string;
}

interface ClanMember {
  id: number;
  username: string;
  xp: number;
  level: number;
  coins: number;
  gems: number;
  badges: string[];
  avatarId: string;
}

const CLAN_COLORS = [
  "hsl(270, 85%, 55%)", "hsl(210, 85%, 55%)", "hsl(150, 70%, 45%)",
  "hsl(340, 80%, 55%)", "hsl(45, 95%, 50%)", "hsl(0, 75%, 55%)",
  "hsl(180, 80%, 50%)", "hsl(25, 95%, 50%)",
];

export default function ClansPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [creating, setCreating] = useState(false);
  const [viewingClan, setViewingClan] = useState<number | null>(null);
  const [newName, setNewName] = useState("");
  const [newTag, setNewTag] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [selectedColor, setSelectedColor] = useState(CLAN_COLORS[0]);

  const { data: allClans = [], isLoading } = useQuery<Clan[]>({
    queryKey: ["/api/clans"],
  });

  const { data: clanDetail, isLoading: detailLoading } = useQuery<{ clan: Clan; members: ClanMember[] }>({
    queryKey: ["/api/clans", viewingClan],
    enabled: viewingClan !== null,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/clans", {
        name: newName, tag: newTag, description: newDesc, color: selectedColor,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({ title: "Clan Created!", description: `[${newTag.toUpperCase()}] ${newName} is ready!` });
      setCreating(false);
      setNewName(""); setNewTag(""); setNewDesc("");
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const joinMutation = useMutation({
    mutationFn: async (clanId: number) => {
      const res = await apiRequest("POST", `/api/clans/${clanId}/join`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({ title: "Joined!", description: "Welcome to the team!" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const leaveMutation = useMutation({
    mutationFn: async (clanId: number) => {
      const res = await apiRequest("POST", `/api/clans/${clanId}/leave`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      setViewingClan(null);
      toast({ title: "Left clan", description: "You left the clan" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const kickMutation = useMutation({
    mutationFn: async ({ clanId, userId }: { clanId: number; userId: number }) => {
      const res = await apiRequest("POST", `/api/clans/${clanId}/kick`, { userId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clans"] });
      if (viewingClan) queryClient.invalidateQueries({ queryKey: ["/api/clans", viewingClan] });
      toast({ title: "Kicked", description: "Member removed" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const myClan = allClans.find(c => c.id === (user as any)?.clanId);

  const [chatMsg, setChatMsg] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { data: chatMessages = [] } = useQuery<{ id: number; username: string; content: string; createdAt: string; userId: number }[]>({
    queryKey: ["/api/chat/clan", viewingClan],
    enabled: viewingClan !== null && (user as any)?.clanId === viewingClan,
    refetchInterval: 5000,
  });

  const sendChatMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await apiRequest("POST", `/api/chat/clan/${viewingClan}`, { content });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/clan", viewingClan] });
      setChatMsg("");
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  if (viewingClan && clanDetail) {
    const { clan, members } = clanDetail;
    const isLeader = clan.leaderId === user?.id;
    const isMember = (user as any)?.clanId === clan.id;

    return (
      <div className="min-h-screen max-w-4xl mx-auto px-4 py-8">
        <Button variant="ghost" size="sm" onClick={() => setViewingClan(null)} className="gap-2 mb-4" data-testid="button-back-clans">
          <ArrowLeft className="w-4 h-4" /> Back to Clans
        </Button>

        <Card className="p-6 mb-6 border-border">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-white shadow-lg" style={{ background: clan.color }}>
              <Shield className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-black">[{clan.tag}] {clan.name}</h1>
              <p className="text-sm text-muted-foreground">{clan.description || "No description"}</p>
              <p className="text-xs text-muted-foreground mt-1">Led by <span className="font-bold">{clan.leaderName}</span></p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
            <div className="text-center p-2 bg-muted/50 rounded-lg">
              <Users className="w-4 h-4 mx-auto mb-1 text-blue-500" />
              <p className="font-black text-lg">{clan.memberCount}</p>
              <p className="text-[10px] text-muted-foreground">Members</p>
            </div>
            <div className="text-center p-2 bg-muted/50 rounded-lg">
              <Star className="w-4 h-4 mx-auto mb-1 text-yellow-500" />
              <p className="font-black text-lg">{clan.totalXP.toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground">Total XP</p>
            </div>
            <div className="text-center p-2 bg-muted/50 rounded-lg">
              <Coins className="w-4 h-4 mx-auto mb-1 text-amber-500" />
              <p className="font-black text-lg">{clan.totalCoins.toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground">Total Coins</p>
            </div>
            <div className="text-center p-2 bg-muted/50 rounded-lg">
              <Gem className="w-4 h-4 mx-auto mb-1 text-green-500" />
              <p className="font-black text-lg">{clan.totalGems}</p>
              <p className="text-[10px] text-muted-foreground">Total Gems</p>
            </div>
            <div className="text-center p-2 bg-muted/50 rounded-lg">
              <Award className="w-4 h-4 mx-auto mb-1 text-purple-500" />
              <p className="font-black text-lg">{clan.totalBadges}</p>
              <p className="text-[10px] text-muted-foreground">Total Badges</p>
            </div>
          </div>

          <div className="flex gap-2">
            {!isMember && !(user as any)?.clanId && (
              <Button onClick={() => joinMutation.mutate(clan.id)} disabled={joinMutation.isPending} className="gap-2 font-bold" data-testid="button-join-clan">
                <Plus className="w-4 h-4" /> Join Clan
              </Button>
            )}
            {isMember && (
              <Button variant="destructive" onClick={() => leaveMutation.mutate(clan.id)} disabled={leaveMutation.isPending} className="gap-2 font-bold" data-testid="button-leave-clan">
                <LogOut className="w-4 h-4" /> Leave Clan
              </Button>
            )}
          </div>
        </Card>

        {isMember && (
          <Card className="p-4 mb-6 border-border">
            <h2 className="text-lg font-black mb-3 flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-purple-500" /> Clan Chat
            </h2>
            <div className="h-64 overflow-y-auto bg-muted/30 rounded-lg p-3 mb-3 space-y-2" data-testid="chat-messages-clan">
              {chatMessages.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-8">No messages yet. Say hello to your clan!</p>
              )}
              {chatMessages.map((msg) => (
                <div key={msg.id} className={`flex flex-col ${msg.userId === user?.id ? "items-end" : "items-start"}`} data-testid={`chat-msg-${msg.id}`}>
                  <div className={`max-w-[80%] rounded-xl px-3 py-2 ${msg.userId === user?.id ? "bg-purple-500 text-white" : "bg-muted"}`}>
                    <p className={`text-[10px] font-bold mb-0.5 ${msg.userId === user?.id ? "text-purple-200" : "text-muted-foreground"}`}>{msg.username}</p>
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
                data-testid="input-chat-clan"
              />
              <Button
                size="sm"
                onClick={() => chatMsg.trim() && sendChatMutation.mutate(chatMsg.trim())}
                disabled={!chatMsg.trim() || sendChatMutation.isPending}
                className="shrink-0"
                data-testid="button-send-chat-clan"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        )}

        <h2 className="text-xl font-black mb-3 flex items-center gap-2">
          <Users className="w-5 h-5" /> Members ({members.length})
        </h2>
        <div className="space-y-2">
          {members.map((m, i) => (
            <Card key={m.id} className={`p-3 flex items-center gap-3 border-border ${m.id === user?.id ? "ring-2 ring-purple-500/30" : ""}`}>
              <span className="font-black text-sm w-6 text-center text-muted-foreground">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">
                  {m.username}
                  {m.id === clan.leaderId && (
                    <Crown className="w-3.5 h-3.5 text-yellow-500 inline ml-1" />
                  )}
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>Lv.{m.level}</span>
                  <span className="flex items-center gap-0.5"><Star className="w-3 h-3" /> {m.xp.toLocaleString()}</span>
                  <span className="flex items-center gap-0.5"><Award className="w-3 h-3" /> {(m.badges || []).length}</span>
                </div>
              </div>
              {isLeader && m.id !== user?.id && (
                <Button size="sm" variant="ghost" onClick={() => kickMutation.mutate({ clanId: clan.id, userId: m.id })} className="text-red-500 hover:text-red-600 h-8" data-testid={`button-kick-${m.id}`}>
                  <UserMinus className="w-4 h-4" />
                </Button>
              )}
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (creating) {
    return (
      <div className="min-h-screen max-w-md mx-auto px-4 py-8">
        <Button variant="ghost" size="sm" onClick={() => setCreating(false)} className="gap-2 mb-4" data-testid="button-back-from-create">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>

        <h1 className="text-2xl font-black mb-6 flex items-center gap-2">
          <Shield className="w-6 h-6 text-purple-500" /> Create a Clan
        </h1>

        <Card className="p-6 space-y-4 border-border">
          <div>
            <label className="text-sm font-bold mb-1 block">Clan Name</label>
            <Input value={newName} onChange={e => setNewName(e.target.value)} maxLength={24} placeholder="Science Squad" data-testid="input-clan-name" />
          </div>
          <div>
            <label className="text-sm font-bold mb-1 block">Tag (up to 5 letters)</label>
            <Input value={newTag} onChange={e => setNewTag(e.target.value.toUpperCase().slice(0, 5))} maxLength={5} placeholder="SCI" data-testid="input-clan-tag" />
          </div>
          <div>
            <label className="text-sm font-bold mb-1 block">Description</label>
            <Input value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="A clan for science lovers!" data-testid="input-clan-desc" />
          </div>
          <div>
            <label className="text-sm font-bold mb-1 block">Color</label>
            <div className="flex gap-2 flex-wrap">
              {CLAN_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setSelectedColor(c)}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${selectedColor === c ? "ring-2 ring-offset-2 ring-purple-500 scale-110" : "border-transparent"}`}
                  style={{ background: c }}
                  data-testid={`color-${c}`}
                />
              ))}
            </div>
          </div>

          <Button
            className="w-full gap-2 font-black"
            onClick={() => createMutation.mutate()}
            disabled={!newName || !newTag || createMutation.isPending}
            data-testid="button-create-clan-submit"
          >
            <Shield className="w-4 h-4" /> Create Clan
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-3xl md:text-4xl font-black flex items-center gap-3">
          <Shield className="w-8 h-8 text-purple-500" /> Clans
        </h1>
        {user && !(user as any).clanId && (
          <Button onClick={() => setCreating(true)} className="gap-2 font-bold" data-testid="button-create-clan">
            <Plus className="w-4 h-4" /> Create Clan
          </Button>
        )}
      </div>
      <Card className="p-4 mb-6 bg-gradient-to-r from-purple-500/5 to-indigo-500/5 border-purple-500/20">
        <p className="text-sm text-muted-foreground">
          <span className="font-bold text-foreground">Clans</span> are large groups of players who band together under a shared name and tag. Anyone can browse and join a clan — no invite needed! Clans have no member limit and compete on the leaderboard by combining everyone's XP, coins, gems, and badges. Create your own or join an existing one!
        </p>
      </Card>

      {myClan && (
        <Card className="p-4 mb-6 bg-gradient-to-r from-purple-500/10 to-blue-500/10 border-purple-500/20 cursor-pointer hover:border-purple-500/40 transition-colors"
          onClick={() => setViewingClan(myClan.id)}
          data-testid="my-clan-card"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white" style={{ background: myClan.color }}>
              <Shield className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="font-bold">[{myClan.tag}] {myClan.name}</p>
              <p className="text-xs text-muted-foreground">{myClan.memberCount} members - Your clan</p>
            </div>
            <Badge variant="secondary" className="font-bold"><Star className="w-3 h-3 mr-1" /> {myClan.totalXP.toLocaleString()} XP</Badge>
          </div>
        </Card>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-2">
          {allClans.map((clan, i) => (
            <motion.div
              key={clan.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <Card
                className="p-4 flex items-center gap-4 border-border cursor-pointer hover:border-purple-500/30 transition-colors"
                onClick={() => setViewingClan(clan.id)}
                data-testid={`clan-card-${clan.id}`}
              >
                <span className={`font-black text-lg w-8 text-center ${i < 3 ? "text-yellow-500" : "text-muted-foreground"}`}>
                  {i + 1}
                </span>
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0 ring-1 ring-white/10"
                  style={{ background: clan.color }}
                >
                  <Shield className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate">[{clan.tag}] {clan.name}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-0.5"><Users className="w-3 h-3" /> {clan.memberCount}</span>
                    <span>-</span>
                    <span className="flex items-center gap-0.5"><Star className="w-3 h-3" /> {clan.totalXP.toLocaleString()} XP</span>
                    <span className="flex items-center gap-0.5"><Gem className="w-3 h-3 text-green-500" /> {clan.totalGems}</span>
                  </div>
                </div>
                {user && !(user as any).clanId && (
                  <Button size="sm" onClick={(e) => { e.stopPropagation(); joinMutation.mutate(clan.id); }} disabled={joinMutation.isPending} className="font-bold gap-1" data-testid={`button-join-${clan.id}`}>
                    <Plus className="w-3 h-3" /> Join
                  </Button>
                )}
              </Card>
            </motion.div>
          ))}

          {allClans.length === 0 && (
            <div className="text-center py-16">
              <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground font-medium text-lg">No clans yet!</p>
              <p className="text-sm text-muted-foreground">Be the first to create one!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
