import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Shield, Users, MessageCircle, Gamepad2, CheckCircle, XCircle,
  Trash2, Eye, Crown, Coins, Gem, Star, Zap, Award, Save, RefreshCw,
  AlertTriangle, RotateCcw, UserX, Trophy, Plus, Loader2, Clock,
  Swords, Heart, Gift, Package, Lock
} from "lucide-react";
import { motion } from "framer-motion";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import type { CommunityPack, Feedback } from "@shared/schema";
import { BADGES } from "@/lib/gameData";

type AdminTab = "feedback" | "packs" | "users" | "daily" | "tournaments" | "gt-questions";

interface AdminUser {
  id: number;
  username: string;
  xp: number;
  coins: number;
  gems: number;
  level: number;
  badges: string[];
  rebirthLevel: number;
  isAdmin: boolean;
  isUltraAdmin: boolean;
  banned: boolean;
  strikes: number;
  inventory: string[];
  bossesDefeated: Record<string, number>;
}

const ALL_BOSSES = [
  { id: "chaos-storm", name: "The Chaos Storm" },
  { id: "dr-blackout", name: "Dr. Blackout" },
  { id: "mutation-master", name: "The Mutation Master" },
  { id: "professor-meltdown", name: "Professor Meltdown" },
  { id: "gravity-king", name: "The Gravity King" },
  { id: "plague-lord", name: "The Plague Lord" },
  { id: "tecton-the-shaker", name: "Tecton the Shaker" },
  { id: "nebula-queen", name: "The Nebula Queen" },
  { id: "the-void", name: "The Void (Secret)" },
  { id: "professor-paradox", name: "Professor Paradox (Secret)" },
  { id: "king-element", name: "King Element (Secret)" },
  { id: "the-architect", name: "The Architect (Secret)" },
  { id: "dark-matter", name: "Dark Matter (Secret)" },
  { id: "nano-swarm", name: "The Nano Swarm (Secret)" },
  { id: "quantum-computer", name: "The Quantum Computer (Secret)" },
];

const REWARD_ITEMS = [
  { id: "reward-storm-crown", name: "Storm Crown (Decoration)" },
  { id: "reward-circuit-aura", name: "Circuit Aura (Decoration)" },
  { id: "reward-gene-cloak", name: "Gene Cloak (Decoration)" },
  { id: "reward-meltdown-flask", name: "Meltdown Flask (Follower)" },
  { id: "reward-gravity-wings", name: "Gravity Wings (Decoration)" },
  { id: "reward-plague-mask", name: "Plague Mask (Avatar)" },
  { id: "reward-void-shadow", name: "Void Shadow (Follower)" },
  { id: "reward-paradox-clock", name: "Paradox Clock (Decoration)" },
  { id: "reward-element-crown", name: "Element Crown (Avatar)" },
  { id: "reward-omega-title", name: "Omega Slayer Title" },
  { id: "reward-tecton-tremor", name: "Tremor Aura (Decoration)" },
  { id: "reward-nebula-crown", name: "Nebula Crown (Avatar)" },
  { id: "reward-architect-blueprint", name: "Blueprint Follower" },
  { id: "reward-dark-matter-veil", name: "Dark Matter Veil (Decoration)" },
  { id: "reward-nano-companion", name: "Nano Companion (Follower)" },
  { id: "reward-quantum-glitch", name: "Quantum Glitch (Decoration)" },
  { id: "reward-all-bosses", name: "Boss Slayer Avatar" },
  { id: "reward-speed-title", name: "Speed Demon Title" },
  { id: "reward-tournament-title", name: "Tournament Champion Title" },
  { id: "reward-clan-champion", name: "Clan Champion Title" },
];

export default function AdminPage() {
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const amUltraAdmin = (currentUser as any)?.username === "Funky_happy2";
  const [tab, setTab] = useState<AdminTab>("feedback");

  const tabs: { id: AdminTab; label: string; icon: any }[] = [
    { id: "feedback", label: "Feedback", icon: MessageCircle },
    { id: "packs", label: "Packs", icon: Gamepad2 },
    { id: "users", label: "Users", icon: Users },
    { id: "daily", label: "Daily", icon: Star },
    { id: "tournaments", label: "Tournaments", icon: Trophy },
    { id: "gt-questions", label: "GT Questions", icon: Swords },
  ];

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-black flex items-center gap-3 mb-2">
          <Shield className="w-8 h-8 text-red-500" /> Admin Panel
        </h1>
        <p className="text-muted-foreground font-medium mb-6">Manage the arcade</p>

        <div className="flex gap-2 mb-6 flex-wrap">
          {tabs.map(t => (
            <Button
              key={t.id}
              variant={tab === t.id ? "default" : "outline"}
              onClick={() => setTab(t.id)}
              className="gap-2 font-bold"
              data-testid={`tab-admin-${t.id}`}
            >
              <t.icon className="w-4 h-4" /> {t.label}
            </Button>
          ))}
        </div>

        {tab === "feedback" && <FeedbackTab />}
        {tab === "packs" && <PacksTab />}
        {tab === "users" && <UsersTab />}
        {tab === "daily" && <DailyTab />}
        {tab === "tournaments" && <TournamentsTab />}
        {tab === "gt-questions" && <GTQuestionsTab />}
      </motion.div>
    </div>
  );
}

function FeedbackTab() {
  const { toast } = useToast();
  const { data: feedbackList = [], isLoading } = useQuery<Feedback[]>({
    queryKey: ["/api/admin/feedback"],
  });

  const markRead = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/admin/feedback/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feedback"] });
      toast({ title: "Marked as read" });
    },
  });

  if (isLoading) return <p className="text-muted-foreground">Loading...</p>;

  return (
    <div className="space-y-3">
      {feedbackList.length === 0 ? (
        <Card className="p-8 text-center">
          <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No feedback yet!</p>
        </Card>
      ) : (
        feedbackList.map(fb => (
          <Card key={fb.id} className={`p-4 ${fb.read ? "opacity-60" : "border-blue-500/30"}`}>
            <div className="flex justify-between items-start gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold">{fb.username}</span>
                  <span className="text-xs text-muted-foreground">{new Date(fb.createdAt).toLocaleDateString()}</span>
                  {!fb.read && <Badge className="bg-blue-500 text-white text-[10px]">New</Badge>}
                </div>
                <p className="text-sm">{fb.message}</p>
              </div>
              {!fb.read && (
                <Button size="sm" variant="outline" onClick={() => markRead.mutate(fb.id)} className="gap-1" data-testid={`button-read-${fb.id}`}>
                  <Eye className="w-3 h-3" /> Read
                </Button>
              )}
            </div>
          </Card>
        ))
      )}
    </div>
  );
}

function PacksTab() {
  const { toast } = useToast();
  const { data: packs = [], isLoading } = useQuery<CommunityPack[]>({
    queryKey: ["/api/admin/packs"],
  });

  const approve = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/admin/packs/${id}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/packs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/packs"] });
      toast({ title: "Pack approved!" });
    },
  });

  const deletePack = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/admin/packs/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/packs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/packs"] });
      toast({ title: "Pack deleted" });
    },
  });

  if (isLoading) return <p className="text-muted-foreground">Loading...</p>;

  return (
    <div className="space-y-3">
      {packs.length === 0 ? (
        <Card className="p-8 text-center">
          <Gamepad2 className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No community packs yet!</p>
        </Card>
      ) : (
        packs.map(pack => (
          <Card key={pack.id} className={`p-4 ${pack.approved ? "" : "border-yellow-500/30 bg-yellow-500/5"}`}>
            <div className="flex justify-between items-start gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold">{pack.title}</span>
                  <Badge variant="outline" className="text-xs">{pack.gameMode}</Badge>
                  {pack.approved ? (
                    <Badge className="bg-green-500 text-white text-[10px]">Approved</Badge>
                  ) : (
                    <Badge className="bg-yellow-500 text-white text-[10px]">Pending</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">by {pack.creatorName} | Y{pack.yearLevel} | {pack.plays} plays</p>
                <p className="text-sm mt-1">{pack.description}</p>
              </div>
              <div className="flex gap-2">
                {!pack.approved && (
                  <Button size="sm" onClick={() => approve.mutate(pack.id)} className="gap-1 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600" data-testid={`button-approve-${pack.id}`}>
                    <CheckCircle className="w-3 h-3" /> Approve
                  </Button>
                )}
                <Button size="sm" variant="destructive" onClick={() => deletePack.mutate(pack.id)} className="gap-1" data-testid={`button-delete-pack-${pack.id}`}>
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}

function UsersTab() {
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const amUltraAdmin = (currentUser as any)?.username === "Funky_happy2";
  const { data: usersList = [], isLoading } = useQuery<AdminUser[]>({
    queryKey: ["/api/admin/users"],
  });
  const [editing, setEditing] = useState<number | null>(null);
  const [editData, setEditData] = useState<{ xp: string; coins: string; gems: string; rebirthLevel: string; badges: string }>({ xp: "", coins: "", gems: "", rebirthLevel: "", badges: "" });
  const [bossPanel, setBossPanel] = useState<number | null>(null);
  const [selectedBoss, setSelectedBoss] = useState("");
  const [selectedMutation, setSelectedMutation] = useState("0");
  const [rewardPanel, setRewardPanel] = useState<number | null>(null);
  const [selectedReward, setSelectedReward] = useState("");

  const grantBossKill = useMutation({
    mutationFn: ({ id, bossId, mutationLevel }: { id: number; bossId: string; mutationLevel: number }) =>
      apiRequest("POST", `/api/admin/users/${id}/grant-boss-kill`, { bossId, mutationLevel }),
    onSuccess: async (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      const boss = ALL_BOSSES.find(b => b.id === variables.bossId);
      const mutLabel = variables.mutationLevel === 0 ? "Base" : variables.mutationLevel === 1 ? "Mutation" : "Omega";
      toast({ title: `Granted ${boss?.name || variables.bossId} (${mutLabel}) kill!` });
      setBossPanel(null);
      setSelectedBoss("");
      setSelectedMutation("0");
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const sealBoss = useMutation({
    mutationFn: ({ id, bossId }: { id: number; bossId: string }) =>
      apiRequest("POST", `/api/admin/users/${id}/seal-boss`, { bossId }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      const boss = ALL_BOSSES.find(b => b.id === variables.bossId);
      toast({ title: `Sealed ${boss?.name || variables.bossId}! Boss progress removed.` });
      setBossPanel(null);
      setSelectedBoss("");
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const grantRewardItem = useMutation({
    mutationFn: ({ id, itemId }: { id: number; itemId: string }) =>
      apiRequest("POST", `/api/admin/users/${id}/grant-reward-item`, { itemId }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      const item = REWARD_ITEMS.find(r => r.id === variables.itemId);
      toast({ title: `Granted ${item?.name || variables.itemId}!` });
      setRewardPanel(null);
      setSelectedReward("");
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const grantFavourite = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/admin/users/${id}/grant-favourite`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({ title: "Admin's Favourite badge granted with 500 coins!" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateUser = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => apiRequest("POST", `/api/admin/users/${id}/update`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({ title: "User updated!" });
      setEditing(null);
    },
  });

  const banUser = useMutation({
    mutationFn: ({ id, banned }: { id: number; banned: boolean }) =>
      apiRequest("POST", `/api/admin/users/${id}/ban`, { banned }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "User status updated" });
    },
  });

  const strikeUser = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/admin/users/${id}/strike`),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "Strike given!" });
    },
  });

  const clearStrikes = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/admin/users/${id}/clear-strikes`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "Strikes cleared" });
    },
  });

  const resetProgress = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/admin/users/${id}/reset-progress`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({ title: "Progress reset!" });
    },
  });

  const toggleAdmin = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/admin/users/${id}/toggle-admin`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "Admin status updated" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteAccount = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/admin/users/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "Account deleted" });
    },
  });

  const startEdit = (user: AdminUser) => {
    setEditing(user.id);
    setEditData({
      xp: String(user.xp),
      coins: String(user.coins),
      gems: String(user.gems),
      rebirthLevel: String(user.rebirthLevel || 0),
      badges: user.badges.join(", "),
    });
  };

  const saveEdit = (userId: number) => {
    const data: any = {
      xp: parseInt(editData.xp) || 0,
      coins: parseInt(editData.coins) || 0,
      gems: parseInt(editData.gems) || 0,
      rebirthLevel: parseInt(editData.rebirthLevel) || 0,
    };
    data.badges = editData.badges.trim()
      ? editData.badges.split(",").map((b: string) => b.trim()).filter(Boolean)
      : [];
    updateUser.mutate({ id: userId, data });
  };

  if (isLoading) return <p className="text-muted-foreground">Loading...</p>;

  return (
    <div className="space-y-3">
      {usersList.map(user => (
        <Card key={user.id} className="p-4">
          <div className="flex justify-between items-start gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="font-bold">{user.username}</span>
                {user.isUltraAdmin && <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-[10px] gap-0.5"><Crown className="w-2.5 h-2.5" /> Ultra Admin</Badge>}
                {user.isAdmin && !user.isUltraAdmin && <Badge className="bg-red-500 text-white text-[10px]">Admin</Badge>}
                {user.banned && <Badge className="bg-red-600 text-white text-[10px]">Banned</Badge>}
                {user.strikes > 0 && (
                  <Badge className="bg-yellow-500 text-white text-[10px] gap-0.5">
                    <AlertTriangle className="w-2.5 h-2.5" /> {user.strikes}/3 Strikes
                  </Badge>
                )}
                <Badge variant="outline" className="text-xs gap-1"><Star className="w-3 h-3" /> Lv.{user.level}</Badge>
              </div>
              <div className="flex gap-3 text-xs text-muted-foreground flex-wrap">
                <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-purple-400" /> {user.xp} XP</span>
                <span className="flex items-center gap-1"><Coins className="w-3 h-3 text-yellow-500" /> {user.coins}</span>
                <span className="flex items-center gap-1"><Gem className="w-3 h-3 text-orange-400" /> {user.gems}</span>
                <span className="flex items-center gap-1"><Award className="w-3 h-3" /> {user.badges.length} badges</span>
                {user.rebirthLevel > 0 && <span className="flex items-center gap-1"><RotateCcw className="w-3 h-3 text-pink-500" /> Rebirth {user.rebirthLevel}</span>}
              </div>
            </div>
            <div className="flex gap-1.5 flex-wrap justify-end">
              {amUltraAdmin && !user.isUltraAdmin && (
                <Button
                  size="sm"
                  variant={user.isAdmin ? "destructive" : "outline"}
                  onClick={() => { if (confirm(user.isAdmin ? `Remove admin status from ${user.username}?` : `Make ${user.username} an admin?`)) toggleAdmin.mutate(user.id); }}
                  className="gap-1 font-bold text-xs"
                  data-testid={`button-toggle-admin-${user.id}`}
                >
                  <Crown className="w-3 h-3" /> {user.isAdmin ? "Remove Admin" : "Make Admin"}
                </Button>
              )}
              {(!user.isAdmin || (amUltraAdmin && !user.isUltraAdmin)) && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => { if (confirm(`Give ${user.username} a strike? (${user.strikes + 1}/3 — auto-ban at 3)`)) strikeUser.mutate(user.id); }}
                    className="gap-1 font-bold text-xs text-yellow-600 border-yellow-400"
                    data-testid={`button-strike-${user.id}`}
                  >
                    <AlertTriangle className="w-3 h-3" /> Strike
                  </Button>
                  {user.strikes > 0 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => clearStrikes.mutate(user.id)}
                      className="gap-1 font-bold text-xs"
                      data-testid={`button-clear-strikes-${user.id}`}
                    >
                      Clear
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant={user.banned ? "outline" : "destructive"}
                    onClick={() => banUser.mutate({ id: user.id, banned: !user.banned })}
                    className="gap-1 font-bold text-xs"
                    data-testid={`button-ban-${user.id}`}
                  >
                    {user.banned ? "Unban" : "Ban"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => { if (confirm(`Reset ALL progress for ${user.username}? This removes XP, coins, gems, badges, and inventory.`)) resetProgress.mutate(user.id); }}
                    className="gap-1 font-bold text-xs text-orange-600 border-orange-400"
                    data-testid={`button-reset-${user.id}`}
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => { if (confirm(`PERMANENTLY DELETE ${user.username}'s account? This cannot be undone!`)) deleteAccount.mutate(user.id); }}
                    className="gap-1 font-bold text-xs"
                    data-testid={`button-delete-${user.id}`}
                  >
                    <UserX className="w-3 h-3" /> Delete
                  </Button>
                </>
              )}
              <Button size="sm" variant="outline" onClick={() => editing === user.id ? setEditing(null) : startEdit(user)} className="font-bold" data-testid={`button-edit-user-${user.id}`}>
                {editing === user.id ? "Cancel" : "Edit"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => { setBossPanel(bossPanel === user.id ? null : user.id); setRewardPanel(null); setSelectedBoss(""); setSelectedMutation("0"); }}
                className="gap-1 font-bold text-xs text-blue-600 dark:text-blue-400 border-blue-400"
                data-testid={`button-grant-boss-${user.id}`}
              >
                <Swords className="w-3 h-3" /> Boss Kill
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => { setRewardPanel(rewardPanel === user.id ? null : user.id); setBossPanel(null); setSelectedReward(""); }}
                className="gap-1 font-bold text-xs text-emerald-600 dark:text-emerald-400 border-emerald-400"
                data-testid={`button-grant-reward-${user.id}`}
              >
                <Gift className="w-3 h-3" /> Reward Item
              </Button>
              {!(user.badges || []).includes("admins-favourite") && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => { if (confirm(`Give ${user.username} the Admin's Favourite badge + 500 coins?`)) grantFavourite.mutate(user.id); }}
                  className="gap-1 font-bold text-xs text-pink-600 dark:text-pink-400 border-pink-400"
                  disabled={grantFavourite.isPending}
                  data-testid={`button-grant-favourite-${user.id}`}
                >
                  <Heart className="w-3 h-3" /> Favourite
                </Button>
              )}
              {(user.badges || []).includes("admins-favourite") && (
                <Badge className="bg-pink-500/20 text-pink-600 dark:text-pink-400 text-[10px] gap-0.5 border-pink-400/50">
                  <Heart className="w-2.5 h-2.5" /> Favourite
                </Badge>
              )}
            </div>
          </div>

          {editing === user.id && (
            <div className="mt-3 pt-3 border-t space-y-2">
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="text-xs font-bold text-muted-foreground">XP</label>
                  <Input type="number" value={editData.xp} onChange={e => setEditData(d => ({ ...d, xp: e.target.value }))} data-testid="input-edit-xp" />
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground">Coins</label>
                  <Input type="number" value={editData.coins} onChange={e => setEditData(d => ({ ...d, coins: e.target.value }))} data-testid="input-edit-coins" />
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground">Gems</label>
                  <Input type="number" value={editData.gems} onChange={e => setEditData(d => ({ ...d, gems: e.target.value }))} data-testid="input-edit-gems" />
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground">Rebirth</label>
                  <Input type="number" min="0" max="100" value={editData.rebirthLevel} onChange={e => setEditData(d => ({ ...d, rebirthLevel: e.target.value }))} data-testid="input-edit-rebirth" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground">Badges</label>
                <div className="max-h-48 overflow-y-auto border rounded-md p-2 mt-1 space-y-1">
                  {BADGES.map(badge => {
                    const currentBadges = editData.badges.split(",").map(b => b.trim()).filter(Boolean);
                    const isSelected = currentBadges.includes(badge.id);
                    return (
                      <label key={badge.id} className="flex items-center gap-2 text-xs cursor-pointer hover:bg-muted/50 p-1 rounded">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {
                            const newBadges = isSelected
                              ? currentBadges.filter(b => b !== badge.id)
                              : [...currentBadges, badge.id];
                            setEditData(d => ({ ...d, badges: newBadges.join(", ") }));
                          }}
                          data-testid={`checkbox-badge-${badge.id}`}
                        />
                        <span className="font-semibold">{badge.name}</span>
                        <span className="text-muted-foreground">({badge.id})</span>
                      </label>
                    );
                  })}
                </div>
              </div>
              <Button size="sm" onClick={() => saveEdit(user.id)} disabled={updateUser.isPending} className="gap-1 font-bold" data-testid="button-save-user">
                <Save className="w-3 h-3" /> Save Changes
              </Button>
            </div>
          )}

          {bossPanel === user.id && (
            <div className="mt-3 pt-3 border-t space-y-3">
              <h4 className="text-sm font-bold flex items-center gap-1.5"><Swords className="w-4 h-4 text-blue-500" /> Grant Boss Kill</h4>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-muted-foreground">Boss</label>
                  <select
                    className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                    value={selectedBoss}
                    onChange={e => setSelectedBoss(e.target.value)}
                    data-testid={`select-boss-${user.id}`}
                  >
                    <option value="">Select a boss...</option>
                    {ALL_BOSSES.map(b => {
                      const defeated = (user.bossesDefeated || {})[b.id] || 0;
                      return (
                        <option key={b.id} value={b.id}>
                          {b.name} {defeated > 0 ? `(defeated lv${defeated})` : ""}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground">Mutation Level</label>
                  <select
                    className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                    value={selectedMutation}
                    onChange={e => setSelectedMutation(e.target.value)}
                    data-testid={`select-mutation-${user.id}`}
                  >
                    <option value="0">Base Form</option>
                    <option value="1">Mutation 1</option>
                    <option value="2">Omega Form</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => selectedBoss && grantBossKill.mutate({ id: user.id, bossId: selectedBoss, mutationLevel: parseInt(selectedMutation) })}
                  disabled={!selectedBoss || grantBossKill.isPending}
                  className="gap-1 font-bold"
                  data-testid={`button-confirm-boss-${user.id}`}
                >
                  <Swords className="w-3 h-3" /> Grant Kill
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => selectedBoss && sealBoss.mutate({ id: user.id, bossId: selectedBoss })}
                  disabled={!selectedBoss || sealBoss.isPending || !((user.bossesDefeated || {} as any)[selectedBoss])}
                  className="gap-1 font-bold"
                  data-testid={`button-seal-boss-${user.id}`}
                >
                  <Lock className="w-3 h-3" /> Seal Boss
                </Button>
              </div>
            </div>
          )}

          {rewardPanel === user.id && (
            <div className="mt-3 pt-3 border-t space-y-3">
              <h4 className="text-sm font-bold flex items-center gap-1.5"><Gift className="w-4 h-4 text-emerald-500" /> Grant Reward Item</h4>
              <div className="max-h-48 overflow-y-auto border rounded-md p-2 space-y-1">
                {REWARD_ITEMS.map(item => {
                  const owned = (user.inventory || []).includes(item.id);
                  return (
                    <label key={item.id} className={`flex items-center gap-2 text-xs p-1 rounded ${owned ? "opacity-50" : "cursor-pointer hover:bg-muted/50"}`}>
                      <input
                        type="radio"
                        name={`reward-${user.id}`}
                        value={item.id}
                        checked={selectedReward === item.id}
                        onChange={() => setSelectedReward(item.id)}
                        disabled={owned}
                        data-testid={`radio-reward-${item.id}-${user.id}`}
                      />
                      <span className="font-semibold">{item.name}</span>
                      {owned && <Badge variant="outline" className="text-[9px] px-1 py-0">Owned</Badge>}
                    </label>
                  );
                })}
              </div>
              <Button
                size="sm"
                onClick={() => selectedReward && grantRewardItem.mutate({ id: user.id, itemId: selectedReward })}
                disabled={!selectedReward || grantRewardItem.isPending}
                className="gap-1 font-bold"
                data-testid={`button-confirm-reward-${user.id}`}
              >
                <Package className="w-3 h-3" /> Grant Item
              </Button>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

function DailyTab() {
  const { toast } = useToast();
  const [gameId, setGameId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetScore, setTargetScore] = useState("100");
  const [xpReward, setXpReward] = useState("50");

  const gameOptions = [
    { id: "gravity-dash", name: "Gravity Dash" },
    { id: "dna-decoder", name: "DNA Decoder" },
    { id: "circuit-crafter", name: "Circuit Crafter" },
    { id: "chemistry-mixer", name: "Chemistry Mixer" },
    { id: "time-travel-scientist", name: "Time Travel Scientist" },
    { id: "element-arena", name: "Element Arena" },
    { id: "ecosystem-builder", name: "Ecosystem Builder" },
    { id: "physics-puzzle-rooms", name: "Physics Puzzle Rooms" },
    { id: "weather-commander", name: "Weather Commander" },
    { id: "microbe-defender", name: "Microbe Defender" },
    { id: "boss-challenge", name: "Boss Challenge" },
    { id: "lab-experiment", name: "Lab Experiment" },
    { id: "community-play", name: "Community Play" },
  ];

  const setChallenge = useMutation({
    mutationFn: () => apiRequest("POST", "/api/admin/daily-challenge", {
      gameId,
      title,
      description,
      targetScore: parseInt(targetScore) || 100,
      xpReward: parseInt(xpReward) || 50,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/daily-challenge"] });
      toast({ title: "Daily challenge set!" });
    },
    onError: () => {
      toast({ title: "Failed", description: "Could not set daily challenge", variant: "destructive" });
    },
  });

  const selectGame = (id: string) => {
    setGameId(id);
    const game = gameOptions.find(g => g.id === id);
    if (game) {
      setTitle(`${game.name} Challenge`);
      setDescription(`Complete the ${game.name.toLowerCase()} challenge to earn bonus XP!`);
    }
  };

  return (
    <Card className="p-6">
      <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
        <RefreshCw className="w-5 h-5" /> Set Today's Daily Challenge
      </h2>
      <div className="space-y-3">
        <div>
          <label className="text-xs font-bold text-muted-foreground">Game</label>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {gameOptions.map(g => (
              <Button
                key={g.id}
                size="sm"
                variant={gameId === g.id ? "default" : "outline"}
                onClick={() => selectGame(g.id)}
                className="text-xs font-bold"
                data-testid={`button-game-${g.id}`}
              >
                {g.name}
              </Button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs font-bold text-muted-foreground">Title</label>
          <Input value={title} onChange={e => setTitle(e.target.value)} data-testid="input-daily-title" />
        </div>
        <div>
          <label className="text-xs font-bold text-muted-foreground">Description</label>
          <Textarea value={description} onChange={e => setDescription(e.target.value)} data-testid="input-daily-desc" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-muted-foreground">Target Score</label>
            <Input type="number" value={targetScore} onChange={e => setTargetScore(e.target.value)} data-testid="input-daily-score" />
          </div>
          <div>
            <label className="text-xs font-bold text-muted-foreground">XP Reward</label>
            <Input type="number" value={xpReward} onChange={e => setXpReward(e.target.value)} data-testid="input-daily-xp" />
          </div>
        </div>
        <Button
          onClick={() => setChallenge.mutate()}
          disabled={!gameId || !title || setChallenge.isPending}
          className="gap-2 font-bold w-full"
          data-testid="button-set-daily"
        >
          <Crown className="w-4 h-4" /> Set Daily Challenge
        </Button>
      </div>
    </Card>
  );
}

function TournamentsTab() {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questionSource, setQuestionSource] = useState<"topic" | "custom" | "community">("topic");
  const [topic, setTopic] = useState("");
  const [gameMode, setGameMode] = useState("quiz");
  const [scope, setScope] = useState("individual");
  const [status, setStatus] = useState("active");
  const [startAt, setStartAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [xpReward, setXpReward] = useState("100");
  const [coinReward, setCoinReward] = useState("50");
  const [gemReward, setGemReward] = useState("5");
  const [communityPackId, setCommunityPackId] = useState("");
  const [questions, setQuestions] = useState<{ question: string; options: string[]; correctIndex: number }[]>([]);
  const [newQ, setNewQ] = useState("");
  const [newOpts, setNewOpts] = useState(["", "", "", ""]);
  const [newCorrect, setNewCorrect] = useState(0);

  const TOPICS = [
    { key: "space", label: "Space & Astronomy" },
    { key: "biology", label: "Biology & Life Science" },
    { key: "chemistry", label: "Chemistry & Elements" },
    { key: "physics", label: "Physics & Forces" },
    { key: "earth", label: "Earth Science & Geology" },
    { key: "animals", label: "Animals & Ecosystems" },
    { key: "human-body", label: "Human Body & Health" },
    { key: "energy", label: "Energy & Electricity" },
    { key: "weather", label: "Weather & Climate" },
    { key: "ocean", label: "Oceans & Marine Life" },
  ];

  const GAME_MODES = [
    { key: "quiz", label: "Quiz Showdown" },
    { key: "speed-round", label: "Speed Round" },
    { key: "survival", label: "Survival Challenge" },
    { key: "boss-rush", label: "Boss Rush" },
    { key: "lab-challenge", label: "Lab Challenge" },
    { key: "element-hunt", label: "Element Hunt" },
  ];

  const { data: tournaments = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/tournaments"],
  });

  const { data: approvedPacks = [] } = useQuery<any[]>({
    queryKey: ["/api/community/packs"],
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const body: any = {
        title,
        description,
        gameMode,
        scope,
        status,
        xpReward: parseInt(xpReward) || 100,
        coinReward: parseInt(coinReward) || 50,
        gemReward: parseInt(gemReward) || 5,
      };
      if (startAt) body.startTime = new Date(startAt).toISOString();
      if (endsAt) body.endTime = new Date(endsAt).toISOString();
      if (questionSource === "topic") {
        body.topic = topic;
        body.type = "admin";
      } else if (questionSource === "custom") {
        body.questions = questions;
        body.type = "admin";
      } else {
        body.type = "community";
        body.packId = parseInt(communityPackId);
      }
      await apiRequest("POST", "/api/tournaments", body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      toast({ title: "Tournament Created!", description: title });
      setTitle(""); setDescription(""); setQuestions([]); setEndsAt(""); setStartAt(""); setTopic("");
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => { await apiRequest("DELETE", `/api/tournaments/${id}`); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      toast({ title: "Tournament Deleted" });
    },
  });

  const addQuestion = () => {
    if (!newQ.trim() || newOpts.some(o => !o.trim())) return;
    setQuestions([...questions, { question: newQ, options: [...newOpts], correctIndex: newCorrect }]);
    setNewQ(""); setNewOpts(["", "", "", ""]); setNewCorrect(0);
  };

  const canCreate = title && !createMutation.isPending && (
    (questionSource === "topic" && topic) ||
    (questionSource === "custom" && questions.length >= 3) ||
    (questionSource === "community" && communityPackId)
  );

  return (
    <Card className="p-6">
      <h2 className="text-xl font-black mb-4 flex items-center gap-2">
        <Trophy className="w-5 h-5 text-yellow-500" /> Create Tournament
      </h2>

      <div className="space-y-4">
        <div>
          <label className="text-xs font-bold text-muted-foreground">Title</label>
          <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Tournament title..." data-testid="input-tournament-name" />
        </div>
        <div>
          <label className="text-xs font-bold text-muted-foreground">Description</label>
          <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="What's this tournament about?" data-testid="input-tournament-desc" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-muted-foreground">Game Mode</label>
            <select className="w-full border rounded-md p-2 mt-1 bg-background text-sm" value={gameMode} onChange={e => setGameMode(e.target.value)} data-testid="select-game-mode">
              {GAME_MODES.map(m => <option key={m.key} value={m.key}>{m.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-muted-foreground">Scope</label>
            <select className="w-full border rounded-md p-2 mt-1 bg-background text-sm" value={scope} onChange={e => setScope(e.target.value)} data-testid="select-scope">
              <option value="individual">Individual</option>
              <option value="team">Team</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-muted-foreground">Status</label>
            <select className="w-full border rounded-md p-2 mt-1 bg-background text-sm" value={status} onChange={e => setStatus(e.target.value)} data-testid="select-status">
              <option value="active">Active (play now)</option>
              <option value="upcoming">Upcoming (scheduled)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-muted-foreground">Ends At (optional)</label>
            <Input type="datetime-local" value={endsAt} onChange={e => setEndsAt(e.target.value)} data-testid="input-tournament-ends" />
          </div>
        </div>

        {status === "upcoming" && (
          <div>
            <label className="text-xs font-bold text-muted-foreground">Starts At</label>
            <Input type="datetime-local" value={startAt} onChange={e => setStartAt(e.target.value)} data-testid="input-tournament-start" />
          </div>
        )}

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-bold text-muted-foreground flex items-center gap-1"><Star className="w-3 h-3" /> XP Reward</label>
            <Input type="number" value={xpReward} onChange={e => setXpReward(e.target.value)} data-testid="input-xp-reward" />
          </div>
          <div>
            <label className="text-xs font-bold text-muted-foreground flex items-center gap-1"><Coins className="w-3 h-3" /> Coin Reward</label>
            <Input type="number" value={coinReward} onChange={e => setCoinReward(e.target.value)} data-testid="input-coin-reward" />
          </div>
          <div>
            <label className="text-xs font-bold text-muted-foreground flex items-center gap-1"><Gem className="w-3 h-3" /> Gem Reward</label>
            <Input type="number" value={gemReward} onChange={e => setGemReward(e.target.value)} data-testid="input-gem-reward" />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-muted-foreground">Question Source</label>
          <div className="flex gap-2 mt-1">
            <Button size="sm" variant={questionSource === "topic" ? "default" : "outline"} onClick={() => setQuestionSource("topic")} data-testid="button-source-topic">Pick a Topic</Button>
            <Button size="sm" variant={questionSource === "custom" ? "default" : "outline"} onClick={() => setQuestionSource("custom")} data-testid="button-source-custom">Custom Questions</Button>
            <Button size="sm" variant={questionSource === "community" ? "default" : "outline"} onClick={() => setQuestionSource("community")} data-testid="button-source-community">Community Pack</Button>
          </div>
        </div>

        {questionSource === "topic" && (
          <div>
            <label className="text-xs font-bold text-muted-foreground">Science Topic (8 questions auto-loaded)</label>
            <select className="w-full border rounded-md p-2 mt-1 bg-background text-sm" value={topic} onChange={e => setTopic(e.target.value)} data-testid="select-topic">
              <option value="">Select a topic...</option>
              {TOPICS.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
            </select>
          </div>
        )}

        {questionSource === "community" && (
          <div>
            <label className="text-xs font-bold text-muted-foreground">Community Pack</label>
            <select
              className="w-full border rounded-md p-2 mt-1 bg-background text-sm"
              value={communityPackId}
              onChange={e => setCommunityPackId(e.target.value)}
              data-testid="select-tournament-pack"
            >
              <option value="">Select a pack...</option>
              {approvedPacks.filter((p: any) => p.approved).map((p: any) => (
                <option key={p.id} value={p.id}>{p.title} ({p.questions?.length || 0} questions)</option>
              ))}
            </select>
          </div>
        )}

        {questionSource === "custom" && (
          <div className="border rounded-lg p-4 space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Questions ({questions.length} added, need 3+)
            </h3>
            <Input value={newQ} onChange={e => setNewQ(e.target.value)} placeholder="Question text..." data-testid="input-q-text" />
            <div className="grid grid-cols-2 gap-2">
              {newOpts.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correct"
                    checked={newCorrect === i}
                    onChange={() => setNewCorrect(i)}
                    data-testid={`radio-correct-${i}`}
                  />
                  <Input
                    value={opt}
                    onChange={e => { const n = [...newOpts]; n[i] = e.target.value; setNewOpts(n); }}
                    placeholder={`Option ${i + 1}`}
                    className={newCorrect === i ? "border-green-500" : ""}
                    data-testid={`input-opt-${i}`}
                  />
                </div>
              ))}
            </div>
            <Button size="sm" onClick={addQuestion} className="gap-2" data-testid="button-add-question">
              <Plus className="w-3 h-3" /> Add Question
            </Button>
            {questions.length > 0 && (
              <div className="space-y-1 mt-2">
                {questions.map((q, i) => (
                  <div key={i} className="text-xs p-2 bg-muted rounded flex justify-between items-center">
                    <span className="font-medium">{i + 1}. {q.question}</span>
                    <Button size="sm" variant="ghost" onClick={() => setQuestions(questions.filter((_, j) => j !== i))} data-testid={`button-remove-q-${i}`}>
                      <Trash2 className="w-3 h-3 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <Button
          onClick={() => createMutation.mutate()}
          disabled={!canCreate}
          className="gap-2 font-bold w-full"
          data-testid="button-create-tournament"
        >
          {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trophy className="w-4 h-4" />}
          Create Tournament
        </Button>
      </div>

      <div className="mt-8">
        <h3 className="font-bold mb-3">All Tournaments ({tournaments.length})</h3>
        {isLoading ? (
          <div className="flex justify-center py-4"><Loader2 className="w-6 h-6 animate-spin" /></div>
        ) : tournaments.length === 0 ? (
          <p className="text-muted-foreground text-sm">No tournaments yet. Create one above!</p>
        ) : (
          <div className="space-y-2">
            {tournaments.map((t: any) => (
              <div key={t.id} className="flex items-center justify-between p-3 border rounded-lg" data-testid={`tournament-item-${t.id}`}>
                <div className="min-w-0 flex-1">
                  <span className="font-bold">{t.title}</span>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <Badge variant={t.status === "active" ? "default" : "outline"} className="text-[10px]">{t.status}</Badge>
                    <Badge variant="outline" className="text-[10px]">{t.gameMode}</Badge>
                    <Badge variant="outline" className="text-[10px]">{t.scope}</Badge>
                    {t.endTime && <span className="text-[10px] text-muted-foreground"><Clock className="w-3 h-3 inline" /> Ends {new Date(t.endTime).toLocaleDateString()}</span>}
                  </div>
                </div>
                <Button size="sm" variant="destructive" onClick={() => deleteMutation.mutate(t.id)} data-testid={`button-delete-tournament-${t.id}`}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

const GT_CATEGORIES = [
  { key: "general", label: "General Science" },
  { key: "space", label: "Space & Astronomy" },
  { key: "biology", label: "Biology & Life Science" },
  { key: "chemistry", label: "Chemistry & Elements" },
  { key: "physics", label: "Physics & Forces" },
  { key: "earth", label: "Earth Science & Geology" },
  { key: "animals", label: "Animals & Ecosystems" },
  { key: "human-body", label: "Human Body & Health" },
  { key: "energy", label: "Energy & Electricity" },
  { key: "weather", label: "Weather & Climate" },
  { key: "ocean", label: "Oceans & Marine Life" },
];

function GTQuestionsTab() {
  const { toast } = useToast();
  const [newQ, setNewQ] = useState("");
  const [newOpts, setNewOpts] = useState(["", "", "", ""]);
  const [newCorrect, setNewCorrect] = useState(0);
  const [newCategory, setNewCategory] = useState("general");
  const [filterCategory, setFilterCategory] = useState("all");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editQ, setEditQ] = useState("");
  const [editOpts, setEditOpts] = useState(["", "", "", ""]);
  const [editCorrect, setEditCorrect] = useState(0);
  const [editCategory, setEditCategory] = useState("general");

  const { data: questions = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/gt-questions"],
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/admin/gt-questions", {
        question: newQ,
        options: newOpts,
        correctIndex: newCorrect,
        category: newCategory,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/gt-questions"] });
      toast({ title: "Question Added!" });
      setNewQ("");
      setNewOpts(["", "", "", ""]);
      setNewCorrect(0);
    },
    onError: () => toast({ title: "Failed to add question", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("PUT", `/api/admin/gt-questions/${id}`, {
        question: editQ,
        options: editOpts,
        correctIndex: editCorrect,
        category: editCategory,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/gt-questions"] });
      toast({ title: "Question Updated!" });
      setEditingId(null);
    },
    onError: () => toast({ title: "Failed to update", variant: "destructive" }),
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, active }: { id: number; active: boolean }) => {
      await apiRequest("PUT", `/api/admin/gt-questions/${id}`, { active });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/gt-questions"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/gt-questions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/gt-questions"] });
      toast({ title: "Question Deleted" });
    },
    onError: () => toast({ title: "Failed to delete", variant: "destructive" }),
  });

  const startEdit = (q: any) => {
    setEditingId(q.id);
    setEditQ(q.question);
    setEditOpts([...q.options]);
    setEditCorrect(q.correctIndex);
    setEditCategory(q.category || "general");
  };

  const filtered = filterCategory === "all" ? questions : questions.filter((q: any) => q.category === filterCategory);
  const activeCount = questions.filter((q: any) => q.active).length;
  const canAdd = newQ.trim() && newOpts.every((o: string) => o.trim());

  return (
    <Card className="p-6 bg-card border-2 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-xl font-black flex items-center gap-2">
          <Swords className="w-5 h-5 text-purple-500" /> Grand Tournament Questions
        </h2>
        <Badge variant="outline" className="text-sm" data-testid="badge-gt-question-count">
          {activeCount} active / {questions.length} total
        </Badge>
      </div>

      <Card className="p-4 bg-muted/30 border space-y-3">
        <h3 className="font-bold text-sm flex items-center gap-2"><Plus className="w-4 h-4" /> Add New Question</h3>
        <Input
          placeholder="Question text..."
          value={newQ}
          onChange={e => setNewQ(e.target.value)}
          data-testid="input-gt-new-question"
        />
        <div className="grid grid-cols-2 gap-2">
          {newOpts.map((opt, i) => (
            <div key={i} className="flex items-center gap-1">
              <Button
                type="button"
                size="sm"
                variant={newCorrect === i ? "default" : "outline"}
                onClick={() => setNewCorrect(i)}
                className={`min-w-[32px] text-xs ${newCorrect === i ? "bg-green-600 hover:bg-green-700" : ""}`}
                data-testid={`button-gt-correct-${i}`}
              >
                {String.fromCharCode(65 + i)}
              </Button>
              <Input
                placeholder={`Option ${String.fromCharCode(65 + i)}`}
                value={opt}
                onChange={e => {
                  const updated = [...newOpts];
                  updated[i] = e.target.value;
                  setNewOpts(updated);
                }}
                className="text-sm"
                data-testid={`input-gt-option-${i}`}
              />
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <select
            value={newCategory}
            onChange={e => setNewCategory(e.target.value)}
            className="border rounded px-2 py-1 text-sm bg-background"
            data-testid="select-gt-category"
          >
            {GT_CATEGORIES.map(c => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </select>
          <Button
            onClick={() => createMutation.mutate()}
            disabled={!canAdd || createMutation.isPending}
            className="bg-purple-600 hover:bg-purple-700 gap-1"
            data-testid="button-gt-add-question"
          >
            {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Add Question
          </Button>
        </div>
      </Card>

      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm font-bold text-muted-foreground">Filter:</span>
        <Button
          size="sm"
          variant={filterCategory === "all" ? "default" : "outline"}
          onClick={() => setFilterCategory("all")}
          className="text-xs"
          data-testid="button-gt-filter-all"
        >
          All ({questions.length})
        </Button>
        {GT_CATEGORIES.map(c => {
          const count = questions.filter((q: any) => q.category === c.key).length;
          if (count === 0) return null;
          return (
            <Button
              key={c.key}
              size="sm"
              variant={filterCategory === c.key ? "default" : "outline"}
              onClick={() => setFilterCategory(c.key)}
              className="text-xs"
              data-testid={`button-gt-filter-${c.key}`}
            >
              {c.label} ({count})
            </Button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="text-center py-8"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
      ) : filtered.length === 0 ? (
        <p className="text-muted-foreground text-center py-4">No questions yet. Add some above!</p>
      ) : (
        <div className="space-y-2 max-h-[500px] overflow-y-auto">
          {filtered.map((q: any) => (
            <div
              key={q.id}
              className={`p-3 border rounded-lg space-y-2 ${q.active ? "bg-card" : "bg-muted/50 opacity-60"}`}
              data-testid={`gt-question-item-${q.id}`}
            >
              {editingId === q.id ? (
                <div className="space-y-2">
                  <Input value={editQ} onChange={e => setEditQ(e.target.value)} data-testid="input-gt-edit-question" />
                  <div className="grid grid-cols-2 gap-2">
                    {editOpts.map((opt, i) => (
                      <div key={i} className="flex items-center gap-1">
                        <Button
                          type="button"
                          size="sm"
                          variant={editCorrect === i ? "default" : "outline"}
                          onClick={() => setEditCorrect(i)}
                          className={`min-w-[32px] text-xs ${editCorrect === i ? "bg-green-600 hover:bg-green-700" : ""}`}
                        >
                          {String.fromCharCode(65 + i)}
                        </Button>
                        <Input
                          value={opt}
                          onChange={e => {
                            const updated = [...editOpts];
                            updated[i] = e.target.value;
                            setEditOpts(updated);
                          }}
                          className="text-sm"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={editCategory}
                      onChange={e => setEditCategory(e.target.value)}
                      className="border rounded px-2 py-1 text-sm bg-background"
                    >
                      {GT_CATEGORIES.map(c => (
                        <option key={c.key} value={c.key}>{c.label}</option>
                      ))}
                    </select>
                    <Button size="sm" onClick={() => updateMutation.mutate(q.id)} disabled={updateMutation.isPending} className="bg-green-600 hover:bg-green-700 gap-1">
                      <Save className="w-3 h-3" /> Save
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm">{q.question}</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {q.options.map((opt: string, i: number) => (
                          <Badge
                            key={i}
                            variant={i === q.correctIndex ? "default" : "outline"}
                            className={`text-[10px] ${i === q.correctIndex ? "bg-green-600" : ""}`}
                          >
                            {String.fromCharCode(65 + i)}: {opt}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-[10px]">{q.category}</Badge>
                        <span className="text-[10px] text-muted-foreground">by {q.createdBy}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleMutation.mutate({ id: q.id, active: !q.active })}
                        className={`text-xs ${q.active ? "text-green-600" : "text-red-500"}`}
                        data-testid={`button-gt-toggle-${q.id}`}
                      >
                        {q.active ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => startEdit(q)} data-testid={`button-gt-edit-${q.id}`}>
                        <RefreshCw className="w-3 h-3" />
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => deleteMutation.mutate(q.id)} data-testid={`button-gt-delete-${q.id}`}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
