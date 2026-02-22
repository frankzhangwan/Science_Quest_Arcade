import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MessageCircle, Send, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function FeedbackPage() {
  const { toast } = useToast();
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (message.trim().length < 3) {
      toast({ title: "Too short", description: "Please write at least 3 characters", variant: "destructive" });
      return;
    }
    setSending(true);
    try {
      await apiRequest("POST", "/api/feedback", { message: message.trim() });
      setSent(true);
      setMessage("");
      toast({ title: "Sent!", description: "Thanks for your feedback! The admin will see it soon." });
    } catch {
      toast({ title: "Error", description: "Failed to send feedback. Try again!", variant: "destructive" });
    }
    setSending(false);
  };

  return (
    <div className="min-h-screen max-w-2xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-black flex items-center gap-3 mb-2">
          <MessageCircle className="w-8 h-8 text-blue-500" /> Feedback
        </h1>
        <p className="text-muted-foreground font-medium mb-6">
          Got an idea, found a bug, or just want to say hi? Send your message to the admin!
        </p>

        {sent ? (
          <Card className="p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Message Sent!</h2>
            <p className="text-muted-foreground mb-4">The admin will read your feedback soon.</p>
            <Button onClick={() => setSent(false)} className="font-bold" data-testid="button-send-another">
              Send Another Message
            </Button>
          </Card>
        ) : (
          <Card className="p-6">
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your feedback, suggestions, or bug reports here..."
              className="min-h-[150px] text-base mb-4"
              maxLength={1000}
              data-testid="input-feedback"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{message.length}/1000</span>
              <Button
                onClick={handleSubmit}
                disabled={sending || message.trim().length < 3}
                className="gap-2 font-bold"
                data-testid="button-send-feedback"
              >
                <Send className="w-4 h-4" /> {sending ? "Sending..." : "Send Feedback"}
              </Button>
            </div>
          </Card>
        )}
      </motion.div>
    </div>
  );
}
