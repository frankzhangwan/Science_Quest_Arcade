import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Newspaper, Pin, Loader2, Megaphone, Sparkles, Wrench,
  Calendar, Trash2, Edit, Plus, X, Check, User, MessageCircle, Send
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

interface NewsComment {
  id: number;
  postId: number;
  userId: number;
  username: string;
  content: string;
  createdAt: string;
}

interface NewsReaction {
  id: number;
  postId: number;
  userId: number;
  emoji: string;
}

const CATEGORIES: { value: string; label: string; icon: typeof Newspaper; color: string }[] = [
  { value: "update", label: "Update", icon: Wrench, color: "bg-blue-500" },
  { value: "event", label: "Event", icon: Sparkles, color: "bg-purple-500" },
  { value: "announcement", label: "Announcement", icon: Megaphone, color: "bg-orange-500" },
  { value: "coming-soon", label: "Coming Soon", icon: Calendar, color: "bg-green-500" },
];

const REACTION_EMOJIS = ["👍", "❤️", "🎉", "😂", "🤯", "🔥"];

function getCategoryInfo(cat: string) {
  return CATEGORIES.find(c => c.value === cat) || CATEGORIES[0];
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function PostComments({ postId, isAdmin }: { postId: number; isAdmin: boolean }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [commentText, setCommentText] = useState("");
  const [showComments, setShowComments] = useState(false);

  const { data: comments = [] } = useQuery<NewsComment[]>({
    queryKey: ["/api/news", postId, "comments"],
    queryFn: async () => {
      const res = await fetch(`/api/news/${postId}/comments`);
      return res.json();
    },
  });

  const { data: reactions = [] } = useQuery<NewsReaction[]>({
    queryKey: ["/api/news", postId, "reactions"],
    queryFn: async () => {
      const res = await fetch(`/api/news/${postId}/reactions`);
      return res.json();
    },
  });

  const commentMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/news/${postId}/comments`, { content: commentText });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to post comment");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news", postId, "comments"] });
      setCommentText("");
    },
    onError: (e: any) => toast({ title: "Oops!", description: e.message, variant: "destructive" }),
  });

  const deleteCommentMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/news/comments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news", postId, "comments"] });
    },
  });

  const reactionMutation = useMutation({
    mutationFn: async (emoji: string) => {
      const res = await apiRequest("POST", `/api/news/${postId}/reactions`, { emoji });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news", postId, "reactions"] });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const reactionCounts = REACTION_EMOJIS.map(emoji => {
    const count = reactions.filter(r => r.emoji === emoji).length;
    const userReacted = reactions.some(r => r.emoji === emoji && r.userId === (user as any)?.id);
    return { emoji, count, userReacted };
  }).filter(r => r.count > 0 || true);

  return (
    <div className="mt-3 pt-3 border-t border-border/50">
      <div className="flex flex-wrap gap-1 mb-2">
        {REACTION_EMOJIS.map(emoji => {
          const info = reactionCounts.find(r => r.emoji === emoji)!;
          return (
            <Button
              key={emoji}
              size="sm"
              variant={info.userReacted ? "default" : "outline"}
              className={`h-7 px-2 text-xs gap-1 ${info.userReacted ? "bg-primary/20 border-primary/40 text-primary hover:bg-primary/30" : ""}`}
              onClick={() => user && reactionMutation.mutate(emoji)}
              disabled={!user || reactionMutation.isPending}
              data-testid={`reaction-${emoji}-${postId}`}
            >
              <span>{emoji}</span>
              {info.count > 0 && <span className="font-bold">{info.count}</span>}
            </Button>
          );
        })}
      </div>

      <Button
        variant="ghost"
        size="sm"
        className="gap-1.5 text-xs text-muted-foreground font-bold h-7"
        onClick={() => setShowComments(!showComments)}
        data-testid={`toggle-comments-${postId}`}
      >
        <MessageCircle className="w-3.5 h-3.5" />
        {comments.length > 0 ? `${comments.length} comment${comments.length !== 1 ? "s" : ""}` : "Comment"}
      </Button>

      {showComments && (
        <div className="mt-2 space-y-2">
          {comments.length > 0 && (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {comments.map(c => (
                <div key={c.id} className="flex gap-2 items-start text-sm" data-testid={`comment-${c.id}`}>
                  <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-3 h-3 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs">{c.username}</span>
                      <span className="text-[10px] text-muted-foreground">{timeAgo(c.createdAt)}</span>
                      {(isAdmin || c.userId === (user as any)?.id) && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-5 w-5 text-red-500 ml-auto"
                          onClick={() => deleteCommentMutation.mutate(c.id)}
                          disabled={deleteCommentMutation.isPending}
                          data-testid={`delete-comment-${c.id}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                    <p className="text-foreground/80 text-xs whitespace-pre-wrap break-words">{c.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {user ? (
            <div className="flex gap-2 items-center">
              <Input
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="text-xs h-8"
                maxLength={500}
                onKeyDown={e => {
                  if (e.key === "Enter" && commentText.trim()) {
                    commentMutation.mutate();
                  }
                }}
                data-testid={`input-comment-${postId}`}
              />
              <Button
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={() => commentMutation.mutate()}
                disabled={!commentText.trim() || commentMutation.isPending}
                data-testid={`submit-comment-${postId}`}
              >
                <Send className="w-3.5 h-3.5" />
              </Button>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">Log in to comment</p>
          )}
        </div>
      )}
    </div>
  );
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
                      <PostComments postId={post.id} isAdmin={isAdmin} />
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
