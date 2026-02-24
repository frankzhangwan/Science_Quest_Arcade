import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sun, Moon, Volume2, VolumeX, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";

interface SettingsPageProps {
  isMuted: boolean;
  onToggleMute: () => void;
}

export default function SettingsPage({ isMuted, onToggleMute }: SettingsPageProps) {
  const { logoutMutation } = useAuth();
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("theme") === "dark";
    }
    return false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  return (
    <div className="max-w-lg mx-auto p-4 space-y-4">
      <h1 className="text-2xl font-bold" data-testid="text-settings-title">Settings</h1>

      <Card>
        <CardContent className="p-4 space-y-3">
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wide">Appearance</h2>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              <span className="text-sm font-semibold">{darkMode ? "Dark Mode" : "Light Mode"}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDarkMode(!darkMode)}
              data-testid="button-toggle-theme"
            >
              {darkMode ? "Switch to Light" : "Switch to Dark"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 space-y-3">
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wide">Sound</h2>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span className="text-sm font-semibold">{isMuted ? "Sound Off" : "Sound On"}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onToggleMute}
              data-testid="button-toggle-sound"
            >
              {isMuted ? "Unmute" : "Mute"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 space-y-3">
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wide">Account</h2>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => logoutMutation.mutate()}
            className="gap-2"
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4" /> Log Out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
