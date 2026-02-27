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
    - **Game Modes**: Features 12 standard and 3 secret game modes with difficulty selection (Easy/Medium/Hard).
    - **Boss Battles**: Includes 6 regular and 3 secret boss battles, each with multi-phase combat and mutation systems.
    - **Lab Experiments**: Offers 6 regular and 3 secret interactive experiments with live visualizations.
    - **Progression System**: Incorporates XP/level progression, a coin/XP economy, and 45+ collectible badges.
    - **Shop**: A comprehensive in-game shop offers 70 items across categories like Avatars, Decorations, Mouse Followers, Badge Styles, Themes, Power-ups, Titles, and Gem Upgrades.
    - **Currencies**: Utilizes coins and gems (earned from community boosts and boss defeats) for in-game purchases.
    - **Trade Center**: Player-to-player trading with anti-scam escrow system. Gifting feature allows sending items/coins to other players.
    - **Community Hub**: Allows users to create, browse, and play community-generated question packs, with like/boost reactions.
    - **Daily Challenges**: API-backed daily challenges with completion tracking.
    - **Leaderboard**: Displays user rankings, visible on profile pages.
    - **Multiplayer**: Features a multiplayer lobby with bot opponents.
    - **Administrative Tools**: Includes admin controls for user management (kick/ban), badge editing, and community pack approval.

## External Dependencies
- **PostgreSQL**: Primary database for application data.
- **Drizzle ORM**: Used for interacting with the PostgreSQL database.
- **LocalStorage**: Browser-based storage for user progress, ensuring no personal data collection.