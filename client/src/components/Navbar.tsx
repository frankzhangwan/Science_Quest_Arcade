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
  MessageCircle, Shield, Award, Sun, Moon, Settings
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

  const userCoins = (user as any)?.coins || 0;
  const userGems = (user as any)?.gems || 0;

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between gap-2 h-16 min-w-0">
          <Link href="/" data-testid="link-home-logo">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-10 h-10 rounded-md bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <Gamepad2 className="w-6 h-6 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg font-bold leading-tight bg-gradient-to-r from-purple-500 via-blue-500 to-emerald-500 bg-clip-text text-transparent">
                  Science Quest
                </h1>
                <p className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground -mt-0.5">
                  Arcade
                </p>
              </div>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-0.5">
            {NAV_ITEMS.map((item) => {
              const isActive = location === item.path;
              return (
                <Link key={item.path} href={item.path}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    size="sm"
                    data-testid={`link-nav-${item.label.toLowerCase()}`}
                    className="gap-1.5 text-xs font-semibold"
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
            {(user as any)?.isAdmin && (
              <Link href="/admin">
                <Button variant={location === "/admin" ? "secondary" : "ghost"} size="sm" className="gap-1.5 text-xs font-semibold text-red-500" data-testid="link-nav-admin">
                  <Shield className="w-4 h-4" /> Admin
                </Button>
              </Link>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {user && (
              <div className="hidden sm:flex items-center gap-1.5">
                <Badge variant="secondary" className="font-bold text-xs gap-1 px-2 py-1" data-testid="text-coins">
                  <Coins className="w-3.5 h-3.5 text-yellow-500" /> {userCoins.toLocaleString()}
                </Badge>
                <Badge variant="secondary" className="font-bold text-xs gap-1 px-2 py-1" data-testid="text-gems">
                  <Gem className="w-3.5 h-3.5 text-orange-400" /> {userGems.toLocaleString()}
                </Badge>
              </div>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="icon" variant="ghost" data-testid="button-options-menu">
                  <Settings className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                {user && (
                  <>
                    <div className="px-2 py-1.5 text-sm font-semibold" data-testid="text-username">
                      {user.username}
                    </div>
                    <div className="sm:hidden flex items-center gap-2 px-2 py-1.5">
                      <Badge variant="secondary" className="font-bold text-xs gap-1 px-2 py-1" data-testid="text-coins-mobile">
                        <Coins className="w-3.5 h-3.5 text-yellow-500" /> {userCoins.toLocaleString()}
                      </Badge>
                      <Badge variant="secondary" className="font-bold text-xs gap-1 px-2 py-1" data-testid="text-gems-mobile">
                        <Gem className="w-3.5 h-3.5 text-orange-400" /> {userGems.toLocaleString()}
                      </Badge>
                    </div>
                    <DropdownMenuSeparator />
                  </>
                )}
                <DropdownMenuItem onClick={() => setDarkMode(!darkMode)} data-testid="button-dark-mode">
                  {darkMode ? <Sun className="w-4 h-4 mr-2" /> : <Moon className="w-4 h-4 mr-2" />}
                  {darkMode ? "Light Mode" : "Dark Mode"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onToggleMute} data-testid="button-mute-toggle">
                  {isMuted ? <VolumeX className="w-4 h-4 mr-2" /> : <Volume2 className="w-4 h-4 mr-2" />}
                  {isMuted ? "Unmute Sounds" : "Mute Sounds"}
                </DropdownMenuItem>
                {user && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => logoutMutation.mutate()} className="text-red-500" data-testid="button-logout">
                      <LogOut className="w-4 h-4 mr-2" />
                      Log Out
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              size="icon"
              variant="ghost"
              className="lg:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-border bg-background px-4 pb-4 pt-2">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = location === item.path;
              return (
                <Link key={item.path} href={item.path}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className="w-full justify-start gap-2 font-semibold"
                    onClick={() => setMobileOpen(false)}
                    data-testid={`link-mobile-${item.label.toLowerCase()}`}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
            {(user as any)?.isAdmin && (
              <Link href="/admin">
                <Button
                  variant={location === "/admin" ? "secondary" : "ghost"}
                  className="w-full justify-start gap-2 font-semibold text-red-500"
                  onClick={() => setMobileOpen(false)}
                  data-testid="link-mobile-admin"
                >
                  <Shield className="w-5 h-5" /> Admin
                </Button>
              </Link>
            )}
            {user && (
              <Button
                variant="ghost"
                className="w-full justify-start gap-2 font-semibold text-red-500"
                onClick={() => { logoutMutation.mutate(); setMobileOpen(false); }}
                data-testid="link-mobile-logout"
              >
                <LogOut className="w-5 h-5" />
                Log Out
              </Button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
