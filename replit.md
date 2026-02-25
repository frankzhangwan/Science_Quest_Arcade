# Science Quest Arcade

## Overview
A fun, colorful educational arcade website for kids ages 9-13 that combines science learning with exciting video game modes. Built with React, Express, and PostgreSQL.

## Recent Changes
- **Feb 25, 2026 (v22)**: Clan entry tests — leaders can add up to 5 multiple-choice science questions to their clan cover page; joiners must pass with a perfect score to join. Test editor in cover page edit form with question builder, 4-option answers, correct answer selector. Clan list shows "Test" badge on clans with entry tests. Join buttons adapt ("Take Entry Test" vs "Join"). Test quiz page with answer selection and submit. `join_test` jsonb column added to clans table. 3 new rebirth-gated bosses: Dark Matter (Rebirth 1, cosmic horror with singularity/big crunch mutations), The Nano Swarm (Rebirth 2, nanotech with grey goo/nanoverse mutations), The Quantum Computer (Rebirth 3, quantum AI with qubit storm/infinite loop mutations). 3 new rebirth-gated lab experiments: Nuclear Fusion Reactor (Rebirth 1), Quantum Tunneling Lab (Rebirth 2), Superconductor Lab (Rebirth 3). Total bosses: 15 (11 regular + 4 secret), total experiments: 16 (10 regular + 6 secret). Homepage stats updated.
- **Feb 25, 2026 (v21)**: Secret content unlock requirements diversified — no longer all rebirth-gated. Secret games: Space Architect (5 badges), Quantum Quest (2000 XP), Fossil Hunter (20 games played), Atomic Blitz (2 bosses defeated), Bio Blaster (Rebirth 1), Physics Frenzy (15 badges + 5000 XP), Rocket Engineer (Rebirth 2 + 4 bosses). Secret bosses: The Void (defeat all 6 regular bosses), Professor Paradox (5000 XP), King Element (50 games), The Architect (20 badges). Secret labs: Magnetic Fields (complete all 6 regular experiments), Crystal Growth (8 badges), Electric Circuits (3000 XP), Gravity Well (3 bosses). All three pages (Arcade, Bosses, Lab) updated to show progress for all requirement types (XP, badges, games, bosses, rebirth).
- **Feb 25, 2026 (v20)**: Clan member profiles now show shop avatars (gradient icon matching equipped avatar), equipped titles, and coins. Co-leader system: clan owners can promote members to co-leaders (blue shield badge) via shield+ button; co-leaders can edit clan cover page and kick regular members; owners can demote co-leaders. Leader transfer on leave prioritizes co-leaders. `co_leaders` jsonb column added to clans table.
- **Feb 25, 2026 (v19)**: Team Tournaments system — `tournaments` and `tournament_entries` DB tables, full CRUD API (list/detail/join/submit/delete), TournamentsPage with tournament browser, team join flow, quiz gameplay (30s timer, combo bonuses, score submission, leaderboard), admin Tournaments tab for creating tournaments (admin-authored questions with builder UI or community pack selection, optional end dates), sidebar nav link with Medal icon.
- **Feb 25, 2026 (v18)**: Teams now have profile pictures (emoji icons) and team colors; leaders can customize via edit button. Team creation includes icon/color picker with live preview. Clans now have full cover pages with gradient banner header (icon + motto + recruiting status), editable Goals, Plans, and Attributes sections displayed in a 3-column grid. Clan leaders can edit the cover page (icon, color, motto, description, goals, plans, attributes, recruiting toggle). Clan list shows recruiting status badges. Daily challenge toast now highlights bonus separately ("Daily Challenge Complete!"). Daily challenge button stays clickable after completion ("Completed! Play Again"). Admin Users tab fixed (amUltraAdmin variable scoped correctly).
- **Feb 25, 2026 (v17)**: Shop items now support `requiredRebirth` and `requiredXp` fields (19 items require rebirth 1-3, 14 items require 500-10K XP). 16 new reward-only items earned from boss defeats (9 boss-specific rewards across all bosses, Omega Slayer title for omega defeats, Boss Slayer avatar for defeating all 6 regular bosses) and hard game completions (5 game rewards for Volcano Lab, Planet Painter, Gravity Dash, Speed Quiz, Circuit Crafter on Hard). Reward items show amber "Earn It!" badges with clear unlock conditions, cannot be purchased or refunded. Shop page has new "Rewards" filter tab, rebirth/XP requirement badges, and reward source labels.
- **Feb 24, 2026 (v16)**: Rebirth gating for games and bosses (requiredRebirth field on GameMode and BossBattle), 26 new milestone badges (7 XP tiers: 500→50K, 6 badge collection tiers: 5→50, 3 streak tiers: 7→30 days, 3 daily tiers: 10→50, 4 game count tiers: 10→250, 3 coin tiers: 1K→15K), total badges now 90+. Secret games require Rebirth 1-5, harder bosses require Rebirth 1-6, UI shows locked states with rebirth progress.
- **Feb 24, 2026 (v15)**: Major content expansion - 6 new game modes (Tectonic Clash, Cell Surgeon, Star Mapper, Acid Base Blitz, Food Chain Frenzy + 1 secret: Rocket Engineer), 3 new bosses (Tecton the Shaker, Nebula Queen + 1 secret: The Architect) with mutations, 4 new lab experiments (Rocket Thrust, Photosynthesis Sim, Acid Rain Lab + 1 secret: Gravity Well), 17 new shop items (2 avatars, 3 decorations, 2 followers, 3 themes, 2 badge styles, 2 titles, 2 powerups), 3 new potions (Badge Doubler, Coin Tsunami, Ultra Boost), 19 new badges, 6 new daily challenges, rebirth requirements rescaled for new content.
- **Feb 24, 2026 (v14)**: Rebirth system (max 100 levels, reset progress for permanent XP/coin multipliers, scaling requirements: level/badges/games/items, badges kept), Potions system (8 buyable temporary boosts: XP Tonic, XP Elixir, Coin Brew, Gold Rush, Lucky Drops, Streak Shield, Mega Boost, XP Supernova; coin/gem pricing, rebirth-gated potions, inventory management, activation with timed effects, dedicated pages with Shop/Inventory tabs).
- **Feb 24, 2026 (v13)**: Teams system (create teams of max 5, invite-link sharing with unique codes, join/leave/kick with leader auto-transfer, team leaderboard by XP), Settings page (dark mode, sound toggle, logout), sidebar profile card (shows equipped avatar, level, XP bar, coins, gems), auto-seeding shop items on empty database.
- **Feb 24, 2026 (v12)**: Sidebar navigation (replaces top navbar, collapsible with localStorage persistence), News system (admin-only post creation/editing/deletion, public news feed with categories: Update/Event/Announcement/Coming Soon, pinned posts, multi-line content).
- **Feb 22, 2026 (v11)**: Clan system (create/join/leave/kick clans with leader auto-transfer, aggregated team stats), ClansPage UI with detail view and member management, LeaderboardPage overhauled with Individual/Team tabs and 5 sort categories (XP, coins, gems, badges, items), shopkeeper badge awarded when all non-gem-upgrade items purchased, difficulty-scaled badge thresholds (easy=350, medium=200, hard=150), Physics Frenzy redesigned as gravity maze game with BFS solvability validation.
- **Feb 22, 2026 (v10)**: Mouse follower particle effects (emoji trails for purchased followers), dark mode toggle (Sun/Moon in navbar with localStorage persistence), shop refund system (70% coin refund for owned items, gem upgrades non-refundable, equipped avatars blocked), game difficulty rebalancing (Volcano Lab harder timers/zones, Planet Painter click limits/scoring), fixed badge awarding for 8 missing games in server-side GAME_BADGE_MAP, fixed handleGameEnd score parameter.
- **Feb 22, 2026 (v9)**: Difficulty selection (Easy/Medium/Hard) for all games, 3 secret quiz modes (Atomic Blitz, Bio Blaster, Physics Frenzy), 3 secret lab experiments (Magnetic Fields, Crystal Growth, Electric Circuits), dedicated Badges page with filters, quiz answer randomization fix, shop items sorted by cost, 3 secret pro-only gem upgrades (level-gated), admin kick/ban system, admin badge editing via checkbox dropdown, gems earned from omega boss defeats, community packs require admin approval.
- **Feb 22, 2026 (v8)**: Orange gem colors (improved visibility), 2 new non-quiz games (Volcano Lab, Planet Painter), 3 secret bosses (The Void, Professor Paradox, King Element), secret boss badges (7 new), secret game mode badges (5 new: eruption-expert, world-builder, space-pioneer, quantum-explorer, fossil-master), Space Architect redesigned as creative ship builder, Quantum Quest level-complete celebration, HomePage stats updated (15+ games, 9 bosses, 45+ badges).
- **Feb 22, 2026 (v7)**: Boss replay system (replay any defeated stage for fun, no rewards), Gravity Dash survival scoring (+5pts/sec), daily challenge diversification (13 challenge types including bosses/lab/community), Gem icon consistency (Sparkles→Gem), special daily challenge routing for non-arcade challenges.
- **Feb 21, 2026 (v6)**: Community Hub feature - browse/create/play community question packs, like/boost reactions, gems currency (earned from boosts, spent on upgrades in shop), gem upgrades section in shop (6 upgrades), server-side upgrade catalog validation, ownership-first delete for packs.
- **Feb 21, 2026 (v5)**: Fixed Lab Rat badge (now tracks experiment completion via API, awards on all 6 done), fixed game badges awarded server-side (first-quest at 100+, game-specific at 200+), added Year Level system (Y5-Y9) with age-appropriate questions for speed quiz and all 6 bosses. Year level selector on Profile page.
- **Feb 21, 2026 (v4)**: Boss battles overhaul - 6 bosses (3 new: Professor Meltdown, Gravity King, Plague Lord), mutation system (2 mutation levels per boss), individual boss badges (18 total), fixed badge awarding on boss defeat, fixed game badges to award at score >= 200 with clear requirements.
- **Feb 21, 2026 (v3)**: Added shop categories (decorations, mouse followers, badge styles), level-locked items, leaderboard rank on profile, fixed daily challenges to fetch from API with completion tracking.
- **Feb 21, 2026 (v2)**: Bot score simulation, launcher continuous rounds, inline score display.
- **Feb 21, 2026**: Initial build of full Science Quest Arcade with all pages, game modes, experiments, boss battles, progression system.

## Architecture
- **Frontend**: React + Tailwind CSS + Shadcn UI + Framer Motion
- **Backend**: Express.js with PostgreSQL (Drizzle ORM)
- **Progress Storage**: LocalStorage (no personal data collection per privacy requirements)
- **Database**: Used for daily challenges
- **Font**: Oxanium (arcade style)
- **Theme**: Vibrant purple/blue/green/orange arcade palette

## Project Structure
```
client/src/
  pages/
    HomePage.tsx       - Hero, featured game, daily challenge, quick play
    ArcadePage.tsx     - 18 game modes (15 standard + 3 secret quiz) with filtering, detail views, difficulty selection
    LabPage.tsx        - 9 interactive experiments (6 regular + 3 secret) with sliders
    BossesPage.tsx     - 9 boss battles (6 regular + 3 secret) with mutations
    BadgesPage.tsx     - Dedicated badge collection with filters (earned/locked/category)
    ClansPage.tsx      - Browse/create/join clans with detail view and member management
    NewsPage.tsx       - Admin-posted news feed with categories and pinned posts
    ProfilePage.tsx    - XP/badges/avatars/streaks
    TeacherPage.tsx    - Printable progress reports
    CommunityPage.tsx  - Browse/create/play community question packs
    SafetyPage.tsx     - Privacy and accessibility info
  components/
    Navbar.tsx         - Navigation with mute toggle
    GamePlayer.tsx     - Interactive quiz-based game player
  lib/
    gameData.ts        - All game, badge, avatar, experiment data
    useLocalProgress.ts- LocalStorage progress hook
shared/
  schema.ts           - Database schema + TypeScript types
server/
  routes.ts           - API endpoints (daily challenge)
  storage.ts          - Database storage layer
```

## Key Features
- 12 standard game modes + 3 unlockable secret modes
- Difficulty selection (Easy/Medium/Hard) for all games
- 6 regular boss battles + 3 secret bosses with multi-phase combat
- 6 regular lab experiments + 3 secret experiments with live visualizations
- 45+ collectible badges with dedicated Badges page
- 8 unlockable avatars + 8 shop avatars
- XP/level progression system
- Coins/XP economy with shop (38 items across 8 categories)
- Shop categories: Avatars, Decorations, Mouse Followers, Badge Styles, Themes, Power-ups, Titles, Gem Upgrades
- Gems currency earned from boosting community packs and omega boss defeats
- Community Hub: create/browse/play question packs, like/boost reactions
- Community packs require admin approval
- Level-locked shop items (requiredLevel field)
- 3 secret pro-only gem upgrades (level-gated)
- Daily challenge system (API-backed with completion tracking)
- Leaderboard with rank shown on profile
- Multiplayer lobby with bot opponents
- Streak tracking
- Teacher/parent progress reports (printable)
- Admin controls: kick/ban users, badge editing, pack approval
- No personal data collection

## User Preferences
- Kid-friendly, encouraging language throughout
- Large buttons, high contrast colors
- No chat features, no external links
- Mute button always available
