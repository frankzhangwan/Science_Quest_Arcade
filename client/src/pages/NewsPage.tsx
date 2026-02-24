import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Newspaper, Pin, Loader2, Megaphone, Sparkles, Wrench,
  Calendar, Trash2, Edit, Plus, X, Check, User
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { useState } from "react";

interface NewsPost {
  id: number;
  title: string;
  content: string;
  category: string;
  authorId: number;
  authorName: string;
  pinned: boolean;
  createdAt: string;
}

const CATEGORIES: { value: string; label: string; icon: typeof Newspaper; color: string }[] = [
  { value: "update", label: "Update", icon: Wrench, color: "bg-blue-500" },
  { value: "event", label: "Event", icon: Sparkles, color: "bg-purple-500" },
  { value: "announcement", label: "Announcement", icon: Megaphone, color: "bg-orange-500" },
  { value: "coming-soon", label: "Coming Soon", icon: Calendar, color: "bg-green-500" },
];

function getCategoryInfo(cat: string) {
  return CATEGORIES.find(c => c.value === cat) || CATEGORIES[0];
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function NewsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const isAdmin = (user as any)?.isAdmin;

  const [composing, setComposing] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("update");
  const [pinned, setPinned] = useState(false);

  const { data: posts = [], isLoading } = useQuery<NewsPost[]>({
    queryKey: ["/api/news"],
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/news", { title, content, category, pinned });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      toast({ title: "Posted!", description: "News published" });
      resetForm();
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("PATCH", `/api/news/${id}`, { title, content, category, pinned });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      toast({ title: "Updated!", description: "News post updated" });
      resetForm();
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/news/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      toast({ title: "Deleted", description: "News post removed" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function resetForm() {
    setComposing(false);
    setEditingId(null);
    setTitle("");
    setContent("");
    setCategory("update");
    setPinned(false);
  }

  function startEdit(post: NewsPost) {
    setEditingId(post.id);
    setTitle(post.title);
    setContent(post.content);
    setCategory(post.category);
    setPinned(post.pinned);
    setComposing(true);
  }

  return (
    <div className="min-h-screen max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-3xl md:text-4xl font-black flex items-center gap-3">
          <Newspaper className="w-8 h-8 text-blue-500" /> News
        </h1>
        {isAdmin && !composing && (
          <Button onClick={() => { resetForm(); setComposing(true); }} className="gap-2 font-bold" data-testid="button-new-post">
            <Plus className="w-4 h-4" /> New Post
          </Button>
        )}
      </div>
      <p className="text-muted-foreground font-medium mb-6">Latest updates and announcements</p>

      {composing && isAdmin && (
        <Card className="p-5 mb-6 border-border space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-black text-lg">{editingId ? "Edit Post" : "New Post"}</h2>
            <Button size="icon" variant="ghost" onClick={resetForm} data-testid="button-cancel-post">
              <X className="w-4 h-4" />
            </Button>
          </div>
          <Input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Post title..."
            className="font-bold"
            data-testid="input-news-title"
          />
          <Textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Write your news post here... You can use multiple lines for longer updates."
            rows={5}
            data-testid="input-news-content"
          />
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map(cat => (
              <Button
                key={cat.value}
                size="sm"
                variant={category === cat.value ? "default" : "outline"}
                onClick={() => setCategory(cat.value)}
                className="gap-1.5 text-xs font-bold"
                data-testid={`category-${cat.value}`}
              >
                <cat.icon className="w-3.5 h-3.5" /> {cat.label}
              </Button>
            ))}
          </div>
          <div className="flex items-center justify-between">
            <Button
              variant={pinned ? "default" : "outline"}
              size="sm"
              onClick={() => setPinned(!pinned)}
              className="gap-1.5 font-bold text-xs"
              data-testid="button-toggle-pin"
            >
              <Pin className="w-3.5 h-3.5" /> {pinned ? "Pinned" : "Pin this post"}
            </Button>
            <Button
              onClick={() => editingId ? updateMutation.mutate(editingId) : createMutation.mutate()}
              disabled={!title || !content || createMutation.isPending || updateMutation.isPending}
              className="gap-2 font-black"
              data-testid="button-submit-post"
            >
              <Check className="w-4 h-4" /> {editingId ? "Update" : "Publish"}
            </Button>
          </div>
        </Card>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16">
          <Newspaper className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground font-medium text-lg">No news yet!</p>
          <p className="text-sm text-muted-foreground">Check back soon for updates.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post, i) => {
            const catInfo = getCategoryInfo(post.category);
            const CatIcon = catInfo.icon;
            return (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className={`p-5 border-border ${post.pinned ? "ring-2 ring-yellow-500/30 bg-yellow-500/5" : ""}`}
                  data-testid={`news-post-${post.id}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg ${catInfo.color} flex items-center justify-center text-white shrink-0 mt-0.5`}>
                      <CatIcon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        {post.pinned && (
                          <Pin className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                        )}
                        <h3 className="font-black text-lg leading-tight">{post.title}</h3>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                        <Badge variant="secondary" className="text-[10px] font-bold gap-1">
                          <CatIcon className="w-3 h-3" /> {catInfo.label}
                        </Badge>
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" /> {post.authorName}
                        </span>
                        <span>{formatDate(post.createdAt)}</span>
                      </div>
                      <div className="text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed">
                        {post.content}
                      </div>
                    </div>
                    {isAdmin && (
                      <div className="flex gap-1 shrink-0">
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => startEdit(post)} data-testid={`button-edit-${post.id}`}>
                          <Edit className="w-3.5 h-3.5" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-red-500" disabled={deleteMutation.isPending} onClick={() => deleteMutation.mutate(post.id)} data-testid={`button-delete-${post.id}`}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
