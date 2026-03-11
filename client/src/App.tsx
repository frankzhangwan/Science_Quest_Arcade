import { useEffect, useState, useCallback } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import Navbar from "@/components/Navbar";
import HomePage from "@/pages/HomePage";
import ArcadePage from "@/pages/ArcadePage";
import LabPage from "@/pages/LabPage";
import BossesPage from "@/pages/BossesPage";
import ProfilePage from "@/pages/ProfilePage";
import TeacherPage from "@/pages/TeacherPage";
import SafetyPage from "@/pages/SafetyPage";
import AuthPage from "@/pages/AuthPage";
import LobbyPage from "@/pages/LobbyPage";
import ShopPage from "@/pages/ShopPage";
import LeaderboardPage from "@/pages/LeaderboardPage";
import CommunityPage from "@/pages/CommunityPage";
import FeedbackPage from "@/pages/FeedbackPage";
import AdminPage from "@/pages/AdminPage";
import BadgesPage from "@/pages/BadgesPage";
import ClansPage from "@/pages/ClansPage";
import NewsPage from "@/pages/NewsPage";
import SettingsPage from "@/pages/SettingsPage";
import TeamsPage from "@/pages/TeamsPage";
import RebirthPage from "@/pages/RebirthPage";
import PotionsPage from "@/pages/PotionsPage";
import TournamentsPage from "@/pages/TournamentsPage";
import TradePage from "@/pages/TradePage";
import ClanBattlePage from "@/pages/ClanBattlePage";
import WorldsPage from "@/pages/WorldsPage";
import GrandTournamentPage from "@/pages/GrandTournamentPage";
import DistrictBattlesPage from "@/pages/DistrictBattlesPage";
import TournamentRankingsPage from "@/pages/TournamentRankingsPage";
import { useLocalProgress } from "@/lib/useLocalProgress";
import { useAuth } from "@/hooks/use-auth";
import MouseFollower from "@/components/MouseFollower";
import ScreenDecorations from "@/components/ScreenDecorations";
import Tutorial from "@/components/Tutorial";

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  return null;
}

function Router() {
  const { user } = useAuth();
  const {
    progress, addXP, addCoins, earnBadge, defeatBoss, recordGamePlay,
    setAvatar, setYearLevel, toggleMute,
  } = useLocalProgress();

  const [showTutorial, setShowTutorial] = useState(() => {
    return !localStorage.getItem("tutorial-done");
  });

  useEffect(() => {
    const handler = () => setShowTutorial(true);
    window.addEventListener("tutorial-reset", handler);
    return () => window.removeEventListener("tutorial-reset", handler);
  }, []);

  const completeTutorial = useCallback(() => {
    localStorage.setItem("tutorial-done", "1");
    setShowTutorial(false);
  }, []);

  if (!user) {
    return (
      <Switch>
        <Route path="/auth" component={AuthPage} />
        <Route path="/safety" component={SafetyPage} />
        <Route>
          <AuthPage />
        </Route>
      </Switch>
    );
  }

  return (
    <>
      {showTutorial && <Tutorial onComplete={completeTutorial} />}
      <ScrollToTop />
      <MouseFollower />
      <ScreenDecorations />
      <Navbar isMuted={progress.isMuted} onToggleMute={toggleMute} />
      <div className="pt-14 md:pt-0 min-h-screen sidebar-content" id="main-content">
      <Switch>
        <Route path="/">
          <HomePage
            xp={progress.xp}
            level={progress.level}
            streak={progress.currentStreak}
            badges={progress.badges}
            totalGamesPlayed={progress.totalGamesPlayed}
          />
        </Route>
        <Route path="/arcade">
          <ArcadePage
            badges={progress.badges}
            onPlayGame={recordGamePlay}
            onAddXP={addXP}
            onEarnBadge={earnBadge}
            yearLevel={progress.yearLevel}
          />
        </Route>
        <Route path="/lobby" component={LobbyPage} />
        <Route path="/lab">
          <LabPage onAddXP={addXP} onEarnBadge={earnBadge} />
        </Route>
        <Route path="/bosses">
          <BossesPage onAddXP={addXP} onAddCoins={addCoins} onEarnBadge={earnBadge} onDefeatBoss={defeatBoss} bossesDefeated={progress.bossesDefeated} yearLevel={progress.yearLevel} xp={progress.xp} badges={progress.badges} totalGamesPlayed={progress.totalGamesPlayed} />
        </Route>
        <Route path="/community" component={CommunityPage} />
        <Route path="/feedback" component={FeedbackPage} />
        {(user as any)?.isAdmin && <Route path="/admin" component={AdminPage} />}
        <Route path="/shop" component={ShopPage} />
        <Route path="/leaderboard" component={LeaderboardPage} />
        <Route path="/clans" component={ClansPage} />
        <Route path="/news" component={NewsPage} />
        <Route path="/badges" component={BadgesPage} />
        <Route path="/teams" component={TeamsPage} />
        <Route path="/tournaments" component={TournamentsPage} />
        <Route path="/rebirth" component={RebirthPage} />
        <Route path="/potions" component={PotionsPage} />
        <Route path="/trade" component={TradePage} />
        <Route path="/worlds" component={WorldsPage} />
        <Route path="/clan-battles" component={ClanBattlePage} />
        <Route path="/grand-tournament" component={GrandTournamentPage} />
        <Route path="/district-battles" component={DistrictBattlesPage} />
        <Route path="/tournament-rankings" component={TournamentRankingsPage} />
        <Route path="/settings">
          <SettingsPage isMuted={progress.isMuted} onToggleMute={toggleMute} />
        </Route>
        <Route path="/profile">
          <ProfilePage
            nickname={progress.nickname}
            avatarId={progress.avatarId}
            xp={progress.xp}
            level={progress.level}
            currentStreak={progress.currentStreak}
            longestStreak={progress.longestStreak}
            badges={progress.badges}
            totalGamesPlayed={progress.totalGamesPlayed}
            gameScores={progress.gameScores}
            inventory={(user as any)?.inventory || []}
            onSetAvatar={setAvatar}
            yearLevel={progress.yearLevel}
            onSetYearLevel={setYearLevel}
          />
        </Route>
        <Route path="/teacher">
          <TeacherPage
            nickname={progress.nickname}
            xp={progress.xp}
            level={progress.level}
            currentStreak={progress.currentStreak}
            longestStreak={progress.longestStreak}
            badges={progress.badges}
            totalGamesPlayed={progress.totalGamesPlayed}
            gameScores={progress.gameScores}
          />
        </Route>
        <Route path="/safety">
          <SafetyPage />
        </Route>
        <Route path="/auth">
          <AuthPage />
        </Route>
        <Route component={NotFound} />
      </Switch>
      </div>
    </>
  );
}

const ALL_THEME_CLASSES = [
  "theme-forest", "theme-ocean", "theme-fire", "theme-arctic",
  "theme-galaxy", "theme-rainbow", "theme-gold", "theme-jungle",
  "theme-volcanic", "reward-planet-theme", "reward-circuit-theme",
  "theme-clan-champion", "theme-team-champion", "theme-supreme-champion",
  "theme-ocean-depths", "theme-magma-core", "theme-frozen-tundra",
  "theme-jungle-canopy", "theme-space-station", "theme-crystal-caverns",
  "theme-storm-citadel", "theme-cyber-grid", "theme-dino-valley",
  "theme-quantum-realm",
];

function DarkModeInitializer() {
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);
  return null;
}

function ThemeApplier() {
  const { user } = useAuth();
  const equippedTheme = (user as any)?.equippedTheme;

  const getThemesEnabled = useCallback(() => {
    const stored = localStorage.getItem("cosmetic-themes");
    return stored !== null ? stored === "true" : true;
  }, []);

  const [themesEnabled, setThemesEnabled] = useState(getThemesEnabled);

  useEffect(() => {
    const handler = () => setThemesEnabled(getThemesEnabled());
    window.addEventListener("cosmetic-settings-changed", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("cosmetic-settings-changed", handler);
      window.removeEventListener("storage", handler);
    };
  }, [getThemesEnabled]);

  useEffect(() => {
    const root = document.documentElement;
    ALL_THEME_CLASSES.forEach((cls) => root.classList.remove(cls));
    if (themesEnabled && equippedTheme && equippedTheme !== "default") {
      root.classList.add(equippedTheme);
    }
  }, [equippedTheme, themesEnabled]);

  return null;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <DarkModeInitializer />
          <ThemeApplier />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
