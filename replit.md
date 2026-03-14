# Science Quest Arcade

## Overview
Science Quest Arcade is an educational website for children aged 9-13, combining science learning with interactive video game modes. Its purpose is to make STEM subjects fun and accessible, fostering an early interest in science through engaging arcade-style gameplay. The project aims to provide a unique, interactive learning experience that educates and entertains.

## User Preferences
- Kid-friendly, encouraging language throughout
- Large buttons, high contrast colors
- No chat features, no external links
- Mute button always available

## System Architecture
The application is built using a modern web stack designed for an engaging user experience and robust functionality.

### UI/UX Design
The design features a vibrant arcade aesthetic with a primary color palette of purple, blue, green, and orange. The Oxanium font is used to enhance the arcade theme. Animations are powered by Framer Motion, and UI components are built with Shadcn UI.

### Technical Implementation
-   **Frontend**: React.js with Tailwind CSS for styling.
-   **Backend**: Express.js for server-side logic and API handling.
-   **Database**: PostgreSQL with Drizzle ORM for data persistence.
-   **Local Storage**: User progression data is stored locally using LocalStorage to maintain user privacy.

### Core Features
-   **Worlds**: 10 themed exploration worlds, each with unique games, bosses, shop items, and badges. Worlds unlock progressively based on player achievements.
-   **Game Modes**: 25+ game types including runner, matching, sorting, memory, defense, clicker, launcher, maze, gravity_maze, space_invaders, sequence, chain_reaction, reaction_tap, word_scramble, catch_falling, pipe_puzzle, slider_match, and more. No single game type appears more than 4 times across all worlds. GamePlayer component handles reward submission internally and displays XP/coins/badges earned on the result screen. Parents use `skipRewardSubmit` prop when they handle their own submission (e.g., LobbyPage for PvP).
-   **Boss Battles**: Includes regular, secret, and world bosses with multi-phase combat and mutation systems, offering unique rewards.
-   **Lab Experiments**: Interactive science experiments with live visualizations.
-   **Progression System**: XP/level progression, a coin/XP economy, and collectible badges. Rebirth system resets coins, game scores, tournament wins/rankings, common/uncommon shop items, lab progress, and boss progress in exchange for permanent multiplier boosts. Tournament wins are tracked per user. Higher rebirths progressively require more varied conditions: bosses defeated (rebirth 3+), longest streak (rebirth 4+), total XP (rebirth 5+), daily challenges completed (rebirth 6+), and coins on hand (rebirth 8+).
-   **In-Game Shop**: Offers a wide array of cosmetic items (avatars, decorations, themes, frames, mouse followers, etc.), power-ups, and currency upgrades. Gem Upgrades include both consumable (per-use) and permanent upgrades. Permanent gem upgrades: Golden Profile, Diamond Profile, XP Mastery (+15% XP), Coin Mastery (+15% coins), Daily Gems (+2 gems on daily rewards), VIP Badge, Rainbow Name, Auto Streak Protector (never lose streaks), Treasure Hunter (+5-15 bonus coins per game), Elite Border, Science Star (+10% XP and coins). Permanent upgrades cannot be re-purchased once owned. Backend enforces level requirements for gated upgrades.
-   **Daily Rewards & Mystery Boxes**: Systems for rewarding daily engagement and providing random item drops.
-   **Currencies**: Coins and Gems used for in-game purchases.
-   **Powerups**: Consumable items that provide in-game advantages.
-   **Player Interaction**:
    -   **Trade Center**: Player-to-player item and coin trading with an escrow system.
    -   **Community Hub**: Users can create, share, and play community-generated question packs.
    -   **1v1 PvP Quiz Duels**: Real-time quiz challenges between players with optional wagers and bot fallback.
-   **Engagement Features**:
    -   **Daily Challenges**: API-backed challenges with completion tracking.
    -   **Leaderboards**: Displays user rankings.
    -   **Multiplayer Lobby**: Supports multiplayer gameplay with bot integration.
    -   **Tournaments**: Individual and team-based tournaments with various game modes and formats, offering significant rewards. Tournament XP system with 12 named tiers (Rookie Scientist → Cosmic Genius). Matchmaking pairs players by tournament tier proximity. Tournament XP awarded on all tournament submissions (individual, team, grand tournament matches for both players). Rankings page at `/tournament-rankings` shows tier progress, all tiers, and top 100 leaderboard. Submit-time gives participation XP/coins/tournamentXP; final rank-based rewards (gems, champion items, badges, tournamentWins) are distributed ONLY when the tournament auto-completes (endTime passes). This prevents duplicate reward distribution from provisional rankings.
    -   **Grand Tournament**: Monthly round-robin championship with districts for Year 3-8. Features group stages (W/D/L soccer scoring), knockout brackets, 6 events (3 individual + 3 team), and massive prizes (5000 coins + 50 gems + 500 XP for champions). Auto-generates each month. Stored in `grand_tournaments` and `grand_tournament_entries` tables. Questions are admin-manageable via `grand_tournament_questions` table (Admin Panel → GT Questions tab). Admins can add/edit/delete/toggle questions with categories. When 5+ active admin questions exist, they replace the hardcoded defaults. Public API: GET `/api/gt-questions/active`. Admin APIs: GET/POST/PUT/DELETE under `/api/admin/gt-questions`.
    -   **District Battles**: Three types of district competitions stored in `district_battles` table: (1) District vs District - districts fight rival districts with combined scores, (2) Internal Battles - players within a district compete for champion, (3) Grand District Showdown - top 5 players from each district's internal battles qualify and fight for the ultimate crown. Auto-generates monthly with 6 VS pairs, 2 internal events per district, and 1 grand showdown.
    -   **Clan Battles**: Clan-versus-clan matchup system featuring mini science quizzes.
    -   **Leader Elections**: In-game election system for clans and teams.
-   **Advanced Boss Mechanics**:
    -   **Boss Mutation System**: Bosses evolve with increasing difficulty and new abilities.
    -   **Boss Skills System**: Omega-level bosses possess unique skills that alter gameplay.
    -   **Battle Powerups**: Consumable power-ups (Shield, Time Freeze, Double Damage, Heal, Mirror Shield, Quick Draw) usable in boss fights and PvP duels. Consumed on use, buy more from shop with gems.
-   **Customization**:
    -   **Mouse Followers**: Canvas-based particle effects that follow the cursor.
    -   **Screen Decorations**: Various CSS-based visual effects for the UI.
    -   **Item Card Animations**: Subtle animations on shop item cards.
    -   **Theme System**: Extensive theming capabilities, including world-specific and leaderboard-exclusive themes that override UI variables.
-   **World-Specific Labs**: 10 exclusive lab experiments tied to themed worlds (Ocean Depths, Volcanic Core, Frozen Tundra, Jungle Canopy, Space Station, Crystal Caverns, Storm Citadel, Cyber Grid, Dino Valley, Quantum Realm) with custom animated visualizations and world filter UI.
-   **Administrative Tools**: Features for user management, content approval, and reward granting.

## External Dependencies
-   **PostgreSQL**: The primary relational database for all application data.
-   **Drizzle ORM**: Used for object-relational mapping to interact with PostgreSQL.
-   **LocalStorage**: Utilized for client-side storage of user progress and settings, avoiding server-side personal data collection.