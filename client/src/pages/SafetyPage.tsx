import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck, Lock, Eye, Volume2, Heart, MessageSquare, Accessibility,
  Globe, UserX, Database, Palette, CheckCircle
} from "lucide-react";
import { motion } from "framer-motion";

const safetyItems = [
  {
    icon: UserX,
    title: "No Personal Data",
    description: "We never ask for your name, email, address, or any personal information. Play freely without worrying about privacy!",
    color: "text-purple-500 dark:text-purple-400",
    bg: "bg-purple-500/10 dark:bg-purple-500/15",
  },
  {
    icon: MessageSquare,
    title: "No Chat Features",
    description: "There are no chat rooms, messaging, or ways to communicate with other players. This keeps everyone safe from strangers.",
    color: "text-blue-500 dark:text-blue-400",
    bg: "bg-blue-500/10 dark:bg-blue-500/15",
  },
  {
    icon: Database,
    title: "Local Storage Only",
    description: "Your game progress stays on your device. Nothing is sent to external servers. Your data belongs to you!",
    color: "text-emerald-500 dark:text-emerald-400",
    bg: "bg-emerald-500/10 dark:bg-emerald-500/15",
  },
  {
    icon: Eye,
    title: "Kid-Friendly Content",
    description: "All games, images, and text are reviewed to be 100% appropriate for ages 9-13. No scary, violent, or inappropriate content.",
    color: "text-yellow-500 dark:text-yellow-400",
    bg: "bg-yellow-500/10 dark:bg-yellow-500/15",
  },
  {
    icon: Volume2,
    title: "Mute Button Always Available",
    description: "Sound too loud? The mute button is always at the top of every page. One click and everything is silent!",
    color: "text-orange-500 dark:text-orange-400",
    bg: "bg-orange-500/10 dark:bg-orange-500/15",
  },
  {
    icon: Heart,
    title: "Encouraging Feedback",
    description: "We never say 'You failed' or use negative language. Every attempt is celebrated, and we always encourage you to try again!",
    color: "text-pink-500 dark:text-pink-400",
    bg: "bg-pink-500/10 dark:bg-pink-500/15",
  },
  {
    icon: Accessibility,
    title: "Large Buttons & Clear Text",
    description: "All buttons are big and easy to click. Text is clear and readable. Colors have high contrast so everything is easy to see.",
    color: "text-teal-500 dark:text-teal-400",
    bg: "bg-teal-500/10 dark:bg-teal-500/15",
  },
  {
    icon: Palette,
    title: "High Contrast Colors",
    description: "We use bright, high-contrast colors that are easy to see for everyone, including players with color vision differences.",
    color: "text-violet-500 dark:text-violet-400",
    bg: "bg-violet-500/10 dark:bg-violet-500/15",
  },
  {
    icon: Globe,
    title: "No External Links",
    description: "All games and content stay within Science Quest Arcade. We never redirect you to external websites or apps.",
    color: "text-sky-500 dark:text-sky-400",
    bg: "bg-sky-500/10 dark:bg-sky-500/15",
  },
  {
    icon: Lock,
    title: "No In-App Purchases",
    description: "Everything in Science Quest Arcade is free! There are no hidden fees, no ads, and no pressure to spend money.",
    color: "text-red-500 dark:text-red-400",
    bg: "bg-red-500/10 dark:bg-red-500/15",
  },
];

export default function SafetyPage() {
  return (
    <div className="min-h-screen max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-black flex items-center gap-3">
          <ShieldCheck className="w-8 h-8 text-emerald-500" /> Safety First
        </h1>
        <p className="text-muted-foreground font-medium mt-1">
          Your safety and privacy are our top priority. Here's how we keep you protected.
        </p>
      </div>

      <Card className="p-6 border-border mb-8 bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-500/20">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-8 h-8 text-emerald-500 flex-shrink-0" />
          <div>
            <h2 className="text-lg font-bold mb-1">Our Safety Promise</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Science Quest Arcade is built with kids' safety at its core. We follow
              strict guidelines to ensure every player has a safe, fun, and
              educational experience. No personal data is ever collected, and all
              content is carefully designed for young learners.
            </p>
          </div>
        </div>
      </Card>

      <div className="grid sm:grid-cols-2 gap-4">
        {safetyItems.map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
          >
            <Card className="p-5 border-border h-full" data-testid={`card-safety-${i}`}>
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-md ${item.bg} flex items-center justify-center flex-shrink-0`}>
                  <item.icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <div>
                  <h3 className="font-bold text-sm mb-1 flex items-center gap-1.5">
                    {item.title}
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="p-6 mt-8 border-border text-center">
        <h3 className="font-bold mb-2">Questions or Concerns?</h3>
        <p className="text-sm text-muted-foreground">
          If a parent or teacher has questions about our safety measures,
          please review this page. All progress data is stored locally on the device
          and can be cleared at any time through the browser settings.
        </p>
      </Card>
    </div>
  );
}
