import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Home, Gamepad2, FlaskConical, Swords, User, BookOpen, ShieldCheck,
  Volume2, VolumeX, Menu, X, LogOut
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";

const NAV_ITEMS = [
  { path: "/", label: "Home", icon: Home },
  { path: "/arcade", label: "Arcade", icon: Gamepad2 },
  { path: "/lab", label: "Lab", icon: FlaskConical },
  { path: "/bosses", label: "Bosses", icon: Swords },
  { path: "/profile", label: "Profile", icon: User },
  { path: "/teacher", label: "Reports", icon: BookOpen },
  { path: "/safety", label: "Safety", icon: ShieldCheck },
];

interface NavbarProps {
  isMuted: boolean;
  onToggleMute: () => void;
}

export default function Navbar({ isMuted, onToggleMute }: NavbarProps) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logoutMutation } = useAuth();

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between gap-2 h-16">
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

          <div className="hidden md:flex items-center gap-1">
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
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <span className="hidden sm:block text-xs font-bold text-muted-foreground" data-testid="text-username">
                {user.username}
              </span>
            )}
            <Button
              size="icon"
              variant="ghost"
              onClick={onToggleMute}
              data-testid="button-mute-toggle"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </Button>
            {user && (
              <Button
                size="icon"
                variant="ghost"
                onClick={() => logoutMutation.mutate()}
                data-testid="button-logout"
                title="Log out"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            )}
            <Button
              size="icon"
              variant="ghost"
              className="md:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 pb-4 pt-2">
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
