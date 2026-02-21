import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Gamepad2, Rocket, Trophy, Sparkles, FlaskConical, Swords, LogIn, UserPlus } from "lucide-react";
import { motion } from "framer-motion";

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const { user, loginMutation, registerMutation } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  if (user) {
    setLocation("/");
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      loginMutation.mutate({ username, password });
    } else {
      registerMutation.mutate({ username, password } as any);
    }
  };

  const isPending = loginMutation.isPending || registerMutation.isPending;

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center mx-auto mb-4">
              <Gamepad2 className="w-9 h-9 text-white" />
            </div>
            <h1 className="text-2xl font-black">
              <span className="bg-gradient-to-r from-purple-500 via-blue-500 to-emerald-500 bg-clip-text text-transparent">
                Science Quest Arcade
              </span>
            </h1>
            <p className="text-muted-foreground text-sm font-medium mt-1">
              {isLogin ? "Welcome back, scientist!" : "Create your scientist account!"}
            </p>
          </div>

          <Card className="p-6 border-border">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="font-semibold">Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  minLength={3}
                  maxLength={20}
                  data-testid="input-username"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="font-semibold">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={4}
                  data-testid="input-password"
                />
              </div>
              <Button
                type="submit"
                className="w-full gap-2 font-bold"
                disabled={isPending}
                data-testid="button-auth-submit"
              >
                {isPending ? (
                  "Loading..."
                ) : isLogin ? (
                  <><LogIn className="w-4 h-4" /> Log In</>
                ) : (
                  <><UserPlus className="w-4 h-4" /> Sign Up</>
                )}
              </Button>
            </form>

            <div className="mt-4 text-center">
              <button
                type="button"
                className="text-sm font-semibold text-purple-500 hover:text-purple-600 dark:text-purple-400"
                onClick={() => setIsLogin(!isLogin)}
                data-testid="button-toggle-auth"
              >
                {isLogin ? "Don't have an account? Sign up!" : "Already have an account? Log in!"}
              </button>
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="hidden lg:flex flex-1 items-center justify-center bg-gradient-to-br from-purple-600/20 via-blue-600/10 to-emerald-600/10 dark:from-purple-600/30 dark:via-blue-600/20 dark:to-emerald-600/10 px-8">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="max-w-md"
        >
          <h2 className="text-3xl font-black mb-6">
            Where Science Feels Like an Arcade Game!
          </h2>
          <div className="space-y-4">
            {[
              { icon: Rocket, text: "13 epic game modes with real science", color: "text-purple-500 dark:text-purple-400" },
              { icon: Swords, text: "Battle 3 science bosses", color: "text-red-500 dark:text-red-400" },
              { icon: FlaskConical, text: "6 interactive lab experiments", color: "text-blue-500 dark:text-blue-400" },
              { icon: Trophy, text: "Earn badges, XP, and level up", color: "text-yellow-500 dark:text-yellow-400" },
              { icon: Sparkles, text: "Unlock secret modes and avatars", color: "text-emerald-500 dark:text-emerald-400" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-background flex items-center justify-center border border-border flex-shrink-0">
                  <item.icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <p className="font-semibold text-sm">{item.text}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
