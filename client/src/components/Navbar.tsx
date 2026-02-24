import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import {
  Home, Gamepad2, FlaskConical, Swords, User, BookOpen, ShieldCheck,
  Volume2, VolumeX, Menu, X, LogOut, Users, ShoppingBag, Trophy, Coins, Globe, Gem,
  MessageCircle, Shield, Award, Sun, Moon, Settings, ChevronLeft, ChevronRight, Newspaper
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
  { path: "/profile", label: "Profile", icon: User },
];

interface NavbarProps {
  isMuted: boolean;
  onToggleMute: () => void;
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

        <div className="border-t border-border p-2 space-y-1 shrink-0">
          {user && !collapsed && (
            <div className="flex items-center gap-1.5 px-1 pb-1">
              <Badge variant="secondary" className="font-bold text-[10px] gap-0.5 px-1.5 py-0.5" data-testid="text-coins">
                <Coins className="w-3 h-3 text-yellow-500" /> {userCoins.toLocaleString()}
              </Badge>
              <Badge variant="secondary" className="font-bold text-[10px] gap-0.5 px-1.5 py-0.5" data-testid="text-gems">
                <Gem className="w-3 h-3 text-orange-400" /> {userGems.toLocaleString()}
              </Badge>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDarkMode(!darkMode)}
            className={`w-full text-xs ${collapsed ? "justify-center px-0" : "justify-start gap-2"}`}
            data-testid="button-dark-mode"
            title={collapsed ? (darkMode ? "Light Mode" : "Dark Mode") : undefined}
          >
            {darkMode ? <Sun className="w-4 h-4 shrink-0" /> : <Moon className="w-4 h-4 shrink-0" />}
            {!collapsed && (darkMode ? "Light Mode" : "Dark Mode")}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleMute}
            className={`w-full text-xs ${collapsed ? "justify-center px-0" : "justify-start gap-2"}`}
            data-testid="button-mute-toggle"
            title={collapsed ? (isMuted ? "Unmute" : "Mute") : undefined}
          >
            {isMuted ? <VolumeX className="w-4 h-4 shrink-0" /> : <Volume2 className="w-4 h-4 shrink-0" />}
            {!collapsed && (isMuted ? "Unmute Sounds" : "Mute Sounds")}
          </Button>
          {user && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => logoutMutation.mutate()}
              className={`w-full text-xs text-red-500 ${collapsed ? "justify-center px-0" : "justify-start gap-2"}`}
              data-testid="button-logout"
              title={collapsed ? "Log Out" : undefined}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!collapsed && "Log Out"}
            </Button>
          )}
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
      </aside>
    </>
  );
}
