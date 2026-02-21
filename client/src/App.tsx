import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Navbar from "@/components/Navbar";
import HomePage from "@/pages/HomePage";
import ArcadePage from "@/pages/ArcadePage";
import LabPage from "@/pages/LabPage";
import BossesPage from "@/pages/BossesPage";
import ProfilePage from "@/pages/ProfilePage";
import TeacherPage from "@/pages/TeacherPage";
import SafetyPage from "@/pages/SafetyPage";
import { useLocalProgress } from "@/lib/useLocalProgress";

function Router() {
  const {
    progress, addXP, earnBadge, recordGamePlay,
    setNickname, setAvatar, toggleMute,
  } = useLocalProgress();

  return (
    <>
      <Navbar isMuted={progress.isMuted} onToggleMute={toggleMute} />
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
          />
        </Route>
        <Route path="/lab">
          <LabPage onAddXP={addXP} onEarnBadge={earnBadge} />
        </Route>
        <Route path="/bosses">
          <BossesPage onAddXP={addXP} onEarnBadge={earnBadge} />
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
            onSetNickname={setNickname}
            onSetAvatar={setAvatar}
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
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
