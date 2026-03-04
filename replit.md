# Science Quest Arcade

## Overview
Science Quest Arcade is an engaging and colorful educational website designed for children aged 9-13. It uniquely combines science learning with interactive video game modes to create an exciting and educational experience. The project aims to make science accessible and fun through arcade-style gameplay, fostering a love for STEM subjects in young users.

## User Preferences
- Kid-friendly, encouraging language throughout
- Large buttons, high contrast colors
- No chat features, no external links
- Mute button always available

## System Architecture
The application is built with a modern web stack:
- **Frontend**: Developed using React, styled with Tailwind CSS, enhanced with Shadcn UI components, and animated with Framer Motion for a dynamic user interface.
- **Backend**: Powered by Express.js, handling server-side logic and API interactions.
- **Database**: PostgreSQL is used for data persistence, with Drizzle ORM facilitating database interactions.
- **Progress Storage**: User progress is stored locally using LocalStorage, adhering to privacy requirements by avoiding personal data collection.
- **UI/UX Design**: The design emphasizes a vibrant arcade aesthetic with a primary color palette of purple, blue, green, and orange. The chosen font, Oxanium, contributes to the arcade theme.
- **Core Features**:
    - **Worlds**: 10 themed exploration worlds (Ocean Depths, Volcanic Core, Frozen Tundra, Jungle Canopy, Space Station, Crystal Caverns, Storm Citadel, Cyber Grid, Dino Valley, Quantum Realm), each with 3 exclusive games, 1 boss with 2 mutations, 3 shop items, and world-specific badges. Worlds unlock progressively based on level, XP, bosses defeated, and gem/coin cost. Games and boss fights are playable inline within the world detail view. World games show a themed intro screen with world emoji, flavor text, glassmorphism card, and science info before gameplay. Route: `/worlds`.
    - **Game Modes**: Features 12 standard, 3 secret, and 25+ world-exclusive game modes with difficulty selection (Easy/Medium/Hard).
    - **Boss Battles**: Includes 8 regular, 6 secret, and 10 world boss battles, each with multi-phase combat and mutation systems. All bosses have unique reward items (decorations, avatars, followers). Defeating all 8 regular bosses earns "Boss Slayer Avatar".
    - **Lab Experiments**: Offers 6 regular and 3 secret interactive experiments with live visualizations.
    - **Progression System**: Incorporates XP/level progression, a coin/XP economy, and 45+ collectible badges.
    - **Shop**: A comprehensive in-game shop offers 166+ items (including 30 world-exclusive items) across categories: Avatars, Decorations, Mouse Followers, Badge Styles, Themes, Frames, Coin Styles, Gem Styles, Power-ups, Titles, and Gem Upgrades. Includes Star Trail (12 gems) and Rainbow Trail (18 gems) cursor effects. Also features Daily Rewards (7-day streak cycle with escalating coins/XP/gems) and Mystery Boxes (Bronze/Silver/Gold tiers with random rewards).
    - **Daily Rewards**: 7-day streak cycle. Day 1: 50 coins + 25 XP, escalating to Day 7: 500 coins + 250 XP + 2 gems. Streak resets if a day is missed. API: GET `/api/shop/daily-reward`, POST `/api/shop/daily-reward/claim`. DB fields: `lastDailyRewardDate`, `dailyRewardStreak`.
    - **Mystery Boxes**: 3 tiers - Bronze (100 coins, level 1+), Silver (300 coins, level 5+), Gold (5 gems, level 10+). Each box can drop coins, XP, gems, or a random shop item. API: GET `/api/shop/mystery-boxes`, POST `/api/shop/mystery-box/open`. DB field: `mysteryBoxesOpened`. Random item drops are filtered by level and price cap per tier.
    - **Currencies**: Utilizes coins and gems (earned from community boosts and boss defeats) for in-game purchases.
    - **Powerups**: Lucky Answer (eliminates one wrong option per question in quiz games, button-triggered), Science Scanner (shows science topic per question), Bonus Round (+50 XP per game), Daily Double (2x daily challenge rewards), Comeback King (+50% XP on losses). All effects applied server-side in `/api/game/result` and `/api/daily-challenge/complete`.
    - **Trade Center**: Player-to-player trading with anti-scam escrow system. Gifting feature allows sending items/coins to other players.
    - **Community Hub**: Allows users to create, browse, and play community-generated question packs, with like/boost reactions.
    - **Daily Challenges**: API-backed daily challenges with completion tracking.
    - **Leaderboard**: Displays user rankings, visible on profile pages.
    - **Multiplayer**: Features a multiplayer lobby with bot opponents.
    - **Administrative Tools**: Includes admin controls for user management (kick/ban), badge editing, community pack approval, grant boss kills (with auto-awarding badges/rewards), grant reward items (secret shop items), and Admin's Favourite badge (awards badge + 500 coins).
    - **Tournaments**: Individual and team tournaments with multiple game modes (quiz, speed-round, survival, boss-rush, lab-challenge, element-hunt), formats (open, elimination, round-robin), gem/coin/XP rewards. Auto-seeds 4 active tournaments. Route: `/tournaments`. Placement rewards: 1st gets full gems, 2nd gets 50%, 3rd gets 25%. Elimination format has admin-triggered round advancement via POST `/api/tournaments/:id/advance-round`. UI shows round progression indicators, bracket with eliminated entries marked OUT, and round-robin standings table.
    - **Clan Battles**: Clan vs clan matchup system with challenge/accept/decline flow. Embedded mini science quiz (5 questions, 200pts each) for each battle round. Reward preview shows gems + XP. Improved matchup display with round-by-round scores, progress bar, and winner indicators. UI integrated into ClansPage.tsx.
    - **Leader Elections**: Election system for clans and teams. Any member can call an election, all members vote. Auto-resolves after 24 hours OR when all members have voted. UI shows live countdown timer, vote percentage bars per candidate, and winner display with final results. Election data stored as jsonb on clans/teams tables.
    - **Boss Mutation System**: Bosses have mutation levels (0-2). Defeating omega form (level 2) awards 5 gems + Omega Slayer Title. `bossesDefeated` properly persisted to DB. Server stores `mutationLevel + 1` to match client's count convention. Boss cards show specific boss name in omega reward text. Mutation difficulty: timer (none → 20s → 12s), wrong damage (25 → 35 → 50), boss heals on wrong (+0 → +4 → +8 HP), more extra questions (0 → 4 → 8). Timer uses refs to avoid stale closure bugs.
    - **Tournament Game Modes**: Each mode has unique mechanics: Boss Rush (3 lives, lose one on miss/timeout), Lab Challenge (hint button removes wrong option at -5pt cost), Element Hunt (time-based scoring, fast transitions, heavy time penalties), Speed Round (15s/25pts), Survival (elimination on wrong answer).
    - **Mouse Followers**: Canvas-based particle system in `client/src/components/MouseFollower.tsx`. Each follower has unique behavior: "trail" (particles follow cursor path), "orbit" (particles orbit mouse position), "connect" (lightning bolts connect to cursor), "chase" (particles chase the cursor), "spin" (dual-direction spinning), "swarm" (buzzing particle cloud). Each follower has distinct shape (circle, diamond, ring, bolt, star), colors, and glow effects. All 18 shop/reward follower IDs map to FOLLOWER_CONFIGS entries. Uses HTML5 Canvas for smooth rendering at z-index 9999.
    - **Screen Decorations**: deco-stars uses fireflies (golden twinkling dots), deco-fireworks uses toned-down fireflies (not emoji-based). CSS-only effects include border-glow, scanlines, vignette, grid-pulse, light-rays, shimmer-edge, plasma-border, aurora, hologram-lines.
    - **Item Card Animations**: Subtle CSS animations on shop item cards mapped via ITEM_CARD_EFFECTS in ShopPage.tsx. All animations are low-intensity (opacity 0.08-0.18 box-shadow, slow 3-6s cycles) to avoid flashing. Animation types: shimmer, glow, sparkle, rainbow, fire, ice, electric, cosmic.
    - **Theme System**: 24 themes total. 14 main shop/reward themes (forest, ocean, fire, arctic, galaxy, rainbow, gold, jungle, volcanic, reward-planet, reward-circuit, clan-champion, team-champion, supreme-champion) + 10 world-exclusive themes (ocean-depths, magma-core, frozen-tundra, jungle-canopy, space-station, crystal-caverns, storm-citadel, cyber-grid, dino-valley, quantum-realm). Each theme overrides full variable set: primary/secondary/accent/ring. ThemeApplier in App.tsx respects the Settings "Themes" toggle (cosmetic-themes localStorage key). Gold theme uses muted neutral secondary to avoid coin text invisibility. Three leaderboard-exclusive themes: Clan Champion (steel-blue, epic), Team Champion (purple, legendary), Supreme Champion (gold/fire, legendary) — dynamically granted/revoked alongside #1 titles when leaderboard is fetched.
    - **Leaderboard #1 Rewards**: Each leaderboard type (individual, clan, team) grants 4 exclusive items: title, theme, avatar, and decoration. All dynamically granted when user/clan/team holds #1 and revoked when they lose it. Avatars registered in SHOP_AVATARS, decorations have DECORATION_CONFIGS entries. Clan Champion = steel-blue border glow, Team Champion = purple shimmer edge, Supreme Champion = gold/fire plasma border.
    - **Gem Upgrades Toggle**: Settings has a "Gem Upgrades" switch that disables all gem upgrade effects (XP Boost, Double Coins, Coin Magnet, Boss Rush, Lab Mastery, Streak Shield, Extra Time, Boss Insight, Golden Profile). Sends `gemUpgradesDisabled` flag to server routes.

## Key Technical Notes
- Tournament schema fields: `gameMode`, `format`, `scope`, `gemReward`, `currentRound`, `maxRounds`, `bracket`
- Clan battle schema: `clan_battles` table with matchups jsonb
- Election schema: `election` jsonb field on clans and teams tables (structure: `{ active, candidates: [{id, username, votes}], votes: {userId: candidateId}, startedAt, startedBy, totalMembers, winner? }`)
- Trade Center uses escrow system (items/coins removed from seller on listing, returned on cancel)
- Reward items (titles, badges earned from gameplay) are blocked from trading/gifting
- World game themes: `client/src/lib/worldGameThemes.ts` provides themed content for all 30 world games. Each game engine (matching, sorting, runner, memory, word_scramble, reaction_tap, clicker, catch_falling, defense, slider_match) accepts an optional `gameId` and uses themed content from this file when available, falling back to generic content for arcade games. Themes include custom pairs, events, colors, emojis, instructions, and background gradients specific to each world. All 10 worlds now have exactly 3 games each.
- World unlock: `POST /api/worlds/unlock` with `{ worldId }`. Server validates costs via trusted `WORLD_COSTS` map (ignores client-supplied costs). Deducts coins and gems server-side. Frontend stores unlock state in localStorage.
- World game badges: All 30 world game IDs are in `GAME_BADGE_MAP` in `server/routes.ts` — badges awarded when score >= threshold.
- Boss questions: Shared via `client/src/lib/bossQuestions.ts`, imported by both BossesPage.tsx and WorldsPage.tsx. Contains BOSS_QUESTIONS_BY_YEAR keyed by bossId with questions per year level (5, 7, 9).
- Boss badges: Server awards badges via BOSS_BADGE_MAP in `/api/boss/defeat` route (maps bossId + mutationLevel to badge). Client also calls `onEarnBadge` for redundancy.
- Rebirth badges: `rebirth-rookie` (1st), `rebirth-veteran` (5th), `rebirth-master` (10th) awarded in `/api/rebirth`
- Potion tracking: `potionsUsed` column on users table, incremented on activation. `potion-brewer` badge at 10 uses.
- Active potions: Checked in both `/api/game/result` and `/api/experiment/complete` for XP/coin multipliers. Potions stack if multiple are active. `potion-shield` also protects streak. `potion-lucky` gives 30% chance of double rewards.

## External Dependencies
- **PostgreSQL**: Primary database for application data.
- **Drizzle ORM**: Used for interacting with the PostgreSQL database.
- **LocalStorage**: Browser-based storage for user progress, ensuring no personal data collection.