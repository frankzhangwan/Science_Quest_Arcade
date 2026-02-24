import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Home, Gamepad2, FlaskConical, Swords, User, BookOpen, ShieldCheck,
  Volume2, VolumeX, Menu, X, LogOut, Users, ShoppingBag, Trophy, Coins, Globe, Gem,
  MessageCircle, Shield, Award, Sun, Moon, Settings, ChevronLeft, ChevronRight, Newspaper,
  Zap
} from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";

const NAV_ITEMS = [
  { path: "/", label: "Home", icon: Home },
  { path: "/arcade", label: "Arcade", icon: Gamepad2 },
  { path: "/lobby", label: "Multiplayer", icon: Users },
  { path: "/lab", label: "Lab", icon: FlaskConical },
  { path: "/bosses", label: "Bosses", icon: Swords },
  { path: "/community", label: "Community", icon: Globe },
  { path: "/shop", label: "Shop", icon: ShoppingBag },
  { path: "/leaderboard", label: "Ranks", icon: Trophy },
  { path: "/clans", label: "Clans", icon: Shield },
  { path: "/badges", label: "Badges", icon: Award },
  { path: "/news", label: "News", icon: Newspaper },
  { path: "/feedback", label: "Feedback", icon: MessageCircle },
];

interface NavbarProps {
  isMuted: boolean;
  onToggleMute: () => void;
}

function computeLevel(xp: number): number {
  let level = 1;
  let xpCheck = 0;
  for (let l = 1; l <= 100; l++) {
    xpCheck += l * 100 + (l - 1) * 50;
    if (xp < xpCheck) { level = l; break; }
  }
  return level;
}

function getLevelXpRange(level: number): { start: number; end: number } {
  let cumulative = 0;
  for (let l = 1; l < level; l++) {
    cumulative += l * 100 + (l - 1) * 50;
  }
  const start = cumulative;
  const end = cumulative + level * 100 + (level - 1) * 50;
  return { start, end };
}

export default function Navbar({ isMuted, onToggleMute }: NavbarProps) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("sidebar-collapsed") === "true";
    }
    return false;
  });
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("theme") === "dark";
    }
    return false;
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { user, logoutMutation } = useAuth();

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem("sidebar-collapsed", String(collapsed));
    document.documentElement.style.setProperty("--sidebar-width", collapsed ? "4rem" : "13rem");
  }, [collapsed]);

  useEffect(() => {
    document.documentElement.style.setProperty("--sidebar-width", collapsed ? "4rem" : "13rem");
  }, []);

  useEffect(() => {
    if (mobileOpen) setMobileOpen(false);
  }, [location]);

  const userCoins = (user as any)?.coins || 0;
  const userGems = (user as any)?.gems || 0;
  const userXp = (user as any)?.xp || 0;
  const userLevel = (user as any)?.level || computeLevel(userXp);
  const username = (user as any)?.username || "";
  const { start: lvlStart, end: lvlEnd } = getLevelXpRange(userLevel);
  const xpInLevel = userXp - lvlStart;
  const xpNeeded = lvlEnd - lvlStart;
  const xpPercent = xpNeeded > 0 ? Math.min(100, Math.round((xpInLevel / xpNeeded) * 100)) : 0;

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <div className="fixed top-0 left-0 z-50 md:hidden flex items-center gap-2 h-14 px-3 bg-background/95 backdrop-blur-sm border-b border-border w-full">
        <Button size="icon" variant="ghost" onClick={() => setMobileOpen(!mobileOpen)} data-testid="button-mobile-menu">
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>
        <Link href="/" data-testid="link-home-logo-mobile">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 rounded-md bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <Gamepad2 className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-base font-bold bg-gradient-to-r from-purple-500 via-blue-500 to-emerald-500 bg-clip-text text-transparent">
              Science Quest
            </h1>
          </div>
        </Link>
        <div className="ml-auto flex items-center gap-1">
          {user && (
            <div className="flex items-center gap-1">
              <Badge variant="secondary" className="font-bold text-[10px] gap-0.5 px-1.5 py-0.5">
                <Coins className="w-3 h-3 text-yellow-500" /> {userCoins.toLocaleString()}
              </Badge>
              <Badge variant="secondary" className="font-bold text-[10px] gap-0.5 px-1.5 py-0.5">
                <Gem className="w-3 h-3 text-orange-400" /> {userGems.toLocaleString()}
              </Badge>
            </div>
          )}
        </div>
      </div>

      <aside className={`fixed top-0 left-0 z-50 h-full bg-background border-r border-border flex flex-col transition-all duration-300 ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      } md:translate-x-0 ${collapsed ? "md:w-16" : "md:w-52"}`}
        data-testid="sidebar"
      >
        <div className={`flex items-center h-14 border-b border-border shrink-0 ${collapsed ? "justify-center px-2" : "px-3 gap-2"}`}>
          <Link href="/" data-testid="link-home-logo">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className={`${collapsed ? "w-9 h-9" : "w-8 h-8"} rounded-md bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shrink-0`}>
                <Gamepad2 className={`${collapsed ? "w-5 h-5" : "w-4 h-4"} text-white`} />
              </div>
              {!collapsed && (
                <div>
                  <h1 className="text-sm font-bold leading-tight bg-gradient-to-r from-purple-500 via-blue-500 to-emerald-500 bg-clip-text text-transparent">
                    Science Quest
                  </h1>
                  <p className="text-[9px] font-semibold tracking-widest uppercase text-muted-foreground -mt-0.5">
                    Arcade
                  </p>
                </div>
              )}
            </div>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.path;
            return (
              <Link key={item.path} href={item.path}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  size="sm"
                  data-testid={`link-nav-${item.label.toLowerCase()}`}
                  className={`w-full font-semibold text-xs ${collapsed ? "justify-center px-0" : "justify-start gap-2"}`}
                  title={collapsed ? item.label : undefined}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  {!collapsed && item.label}
                </Button>
              </Link>
            );
          })}
          {(user as any)?.isAdmin && (
            <Link href="/admin">
              <Button
                variant={location === "/admin" ? "secondary" : "ghost"}
                size="sm"
                className={`w-full font-semibold text-xs text-red-500 ${collapsed ? "justify-center px-0" : "justify-start gap-2"}`}
                data-testid="link-nav-admin"
                title={collapsed ? "Admin" : undefined}
              >
                <Shield className="w-4 h-4 shrink-0" />
                {!collapsed && "Admin"}
              </Button>
            </Link>
          )}
        </nav>

        <div className="border-t border-border shrink-0">
          <div className="px-2 pt-2 pb-1">
            <Button
              variant={settingsOpen ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setSettingsOpen(!settingsOpen)}
              className={`w-full text-xs ${collapsed ? "justify-center px-0" : "justify-start gap-2"}`}
              data-testid="button-settings"
              title={collapsed ? "Settings" : undefined}
            >
              <Settings className="w-4 h-4 shrink-0" />
              {!collapsed && "Settings"}
            </Button>
          </div>

          {settingsOpen && (
            <div className={`px-2 pb-1 space-y-0.5 ${collapsed ? "hidden" : ""}`}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDarkMode(!darkMode)}
                className="w-full text-xs justify-start gap-2"
                data-testid="button-dark-mode"
              >
                {darkMode ? <Sun className="w-4 h-4 shrink-0" /> : <Moon className="w-4 h-4 shrink-0" />}
                {darkMode ? "Light Mode" : "Dark Mode"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggleMute}
                className="w-full text-xs justify-start gap-2"
                data-testid="button-mute-toggle"
              >
                {isMuted ? <VolumeX className="w-4 h-4 shrink-0" /> : <Volume2 className="w-4 h-4 shrink-0" />}
                {isMuted ? "Unmute Sounds" : "Mute Sounds"}
              </Button>
              {user && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => logoutMutation.mutate()}
                  className="w-full text-xs text-red-500 justify-start gap-2"
                  data-testid="button-logout"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  Log Out
                </Button>
              )}
            </div>
          )}

          {settingsOpen && collapsed && (
            <div className="px-2 pb-1 space-y-0.5">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDarkMode(!darkMode)}
                className="w-full text-xs justify-center px-0"
                data-testid="button-dark-mode"
                title={darkMode ? "Light Mode" : "Dark Mode"}
              >
                {darkMode ? <Sun className="w-4 h-4 shrink-0" /> : <Moon className="w-4 h-4 shrink-0" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggleMute}
                className="w-full text-xs justify-center px-0"
                data-testid="button-mute-toggle-collapsed"
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX className="w-4 h-4 shrink-0" /> : <Volume2 className="w-4 h-4 shrink-0" />}
              </Button>
              {user && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => logoutMutation.mutate()}
                  className="w-full text-xs text-red-500 justify-center px-0"
                  data-testid="button-logout-collapsed"
                  title="Log Out"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                </Button>
              )}
            </div>
          )}

          {user && (
            <div className={`border-t border-border ${collapsed ? "p-2" : "p-3"}`}>
              {collapsed ? (
                <Link href="/profile">
                  <Button
                    variant={location === "/profile" ? "secondary" : "ghost"}
                    size="sm"
                    className="w-full justify-center px-0"
                    title={username}
                    data-testid="link-nav-profile"
                  >
                    <User className="w-4 h-4 shrink-0" />
                  </Button>
                </Link>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate" data-testid="text-sidebar-username">{username}</p>
                      <p className="text-[10px] text-muted-foreground font-semibold">Level {userLevel}</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Zap className="w-3 h-3 text-purple-400" />
                      <span className="font-bold">{xpInLevel.toLocaleString()}</span>
                      <span>/</span>
                      <span>{xpNeeded.toLocaleString()} XP</span>
                    </div>
                    <Progress value={xpPercent} className="h-1.5" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="secondary" className="font-bold text-[10px] gap-0.5 px-1.5 py-0.5" data-testid="text-coins">
                      <Coins className="w-3 h-3 text-yellow-500" /> {userCoins.toLocaleString()}
                    </Badge>
                    <Badge variant="secondary" className="font-bold text-[10px] gap-0.5 px-1.5 py-0.5" data-testid="text-gems">
                      <Gem className="w-3 h-3 text-orange-400" /> {userGems.toLocaleString()}
                    </Badge>
                  </div>
                  <Link href="/profile">
                    <Button
                      variant={location === "/profile" ? "secondary" : "outline"}
                      size="sm"
                      className="w-full text-xs font-bold gap-2"
                      data-testid="link-nav-profile"
                    >
                      <User className="w-3.5 h-3.5" /> View Profile
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}

          <div className="px-2 pb-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCollapsed(!collapsed)}
              className={`w-full text-xs hidden md:flex ${collapsed ? "justify-center px-0" : "justify-start gap-2"}`}
              data-testid="button-collapse-sidebar"
              title={collapsed ? "Expand" : "Collapse"}
            >
              {collapsed ? <ChevronRight className="w-4 h-4 shrink-0" /> : <ChevronLeft className="w-4 h-4 shrink-0" />}
              {!collapsed && "Collapse"}
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}
