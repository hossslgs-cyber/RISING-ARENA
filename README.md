Arena Rising
A free-to-play browser-based twin-stick action game with infinite survival arenas and a 100-stage adventure campaign. Built with Next.js, Phaser 3, and Supabase — completely free to host and play.
https://vercel.com
https://supabase.com
https://phaser.io
Table of Contents
Features
Tech Stack
Getting Started
Project Structure
Game Modes
Development Roadmap
Deployment
Environment Variables
Contributing
License
Features
Survival Mode
Infinite procedural arena with chunk-based generation
Non-stop enemy waves spawning from screen edges
Level up every 100 kills (+50 stat points to distribute)
Three weapon types: Sword, Gun, Melee (switch with 1/2/3)
Coin drops for meta-upgrades (abilities & weapons)
Continue from death or restart with 15% stat penalty
Real-time global leaderboard (batched updates every 5s)
Adventure Mode
100 stages with linear progression
5 mission types: Kill All, Survive, Collect, Boss, Escort
Energy system: 6 bars, 1 consumed per attempt, refills every 20 minutes
Difficulty scaling: Linear → Exponential → Boss spikes
Shared character progression with Survival Mode
Unique rewards every 10 stages
Character System
6 starter characters with unique base stats
Free username changes anytime
Visual customization: skins, weapon recolors, accessories
Stat cap: 1000 per stat (Health, Mana, Sword, Gun, Melee)
Social & Competitive
Social login (Google, Discord, Twitter)
Global leaderboards for both modes
Personal run history
Zero-cost hosting on Vercel + Supabase
Tech Stack
Table
Layer	Technology	Cost
Frontend	Next.js 14 (React, TypeScript)	Free
Game Engine	Phaser 3 (Canvas 2D)	Free
Styling	Tailwind CSS	Free
Auth	NextAuth.js (OAuth 2.0)	Free
Database	Supabase PostgreSQL	Free (500MB)
Realtime	Supabase Realtime	Free (2M messages/mo)
Hosting	Vercel Hobby	Free (100GB bandwidth)
Assets	OpenGameArt, itch.io, Kenney.nl	Free
Getting Started
Prerequisites
Node.js 18+ and npm/yarn/pnpm
Git
A Vercel account (free)
A Supabase account (free)
OAuth app credentials (Google, Discord, or Twitter)
1. Clone the Repository
bash
Copy
git clone https://github.com/yourusername/arena-rising.git
cd arena-rising
2. Install Dependencies
bash
Copy
npm install
Developer quick start

1. Install dependencies:

```bash
npm install
```

2. Run dev server:

```bash
npm run dev
```

Open http://localhost:3000 to view the minimal Phaser scene.

Files added:
- `pages/index.tsx` — landing page and game container
- `src/game` — Phaser initializer and minimal `GameScene`
- `package.json`, `tsconfig.json`, `next.config.js` — project scaffold
3. Set Up Environment Variables
Create a .env.local file in the root:
env
Copy
# NextAuth.js
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_random_secret_key_here

# OAuth Providers (add at least one)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_CLIENT_SECRET=your_discord_client_secret

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
4. Set Up Supabase Database
Run the migration files in supabase/migrations/ or execute in Supabase SQL Editor:
sql
Copy
-- Profiles table
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    username TEXT NOT NULL DEFAULT 'Warrior#' || floor(random() * 10000),
    character_id TEXT NOT NULL DEFAULT 'knight',
    owned_skins TEXT[] DEFAULT '{}',
    equipped_skin TEXT,
    coins INTEGER DEFAULT 0,
    total_kills INTEGER DEFAULT 0,
    highest_survival_level INTEGER DEFAULT 0,
    highest_adventure_stage INTEGER DEFAULT 0,
    adventure_energy INTEGER DEFAULT 6,
    energy_last_refill TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Upgrades table
CREATE TABLE upgrades (
    user_id UUID PRIMARY KEY REFERENCES profiles(id),
    dash_level INTEGER DEFAULT 0,
    aoe_level INTEGER DEFAULT 0,
    heal_level INTEGER DEFAULT 0,
    shield_level INTEGER DEFAULT 0,
    berserk_level INTEGER DEFAULT 0,
    fire_rate_level INTEGER DEFAULT 0,
    damage_level INTEGER DEFAULT 0,
    pierce_level INTEGER DEFAULT 0,
    crit_chance_level INTEGER DEFAULT 0,
    ammo_capacity_level INTEGER DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Adventure progress
CREATE TABLE adventure_progress (
    user_id UUID PRIMARY KEY REFERENCES profiles(id),
    current_stage INTEGER DEFAULT 1,
    stages_completed INTEGER[] DEFAULT '{}',
    stage_retries JSONB DEFAULT '{}',
    best_times JSONB DEFAULT '{}',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Survival runs
CREATE TABLE survival_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id),
    active BOOLEAN DEFAULT true,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_saved TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    health INTEGER DEFAULT 100,
    mana INTEGER DEFAULT 50,
    sword_stat INTEGER DEFAULT 10,
    gun_stat INTEGER DEFAULT 10,
    melee_stat INTEGER DEFAULT 10,
    level INTEGER DEFAULT 1,
    kills INTEGER DEFAULT 0,
    coins_earned INTEGER DEFAULT 0,
    position_x FLOAT DEFAULT 0,
    position_y FLOAT DEFAULT 0,
    current_wave INTEGER DEFAULT 1
);
Enable Realtime for the leaderboard_survival and leaderboard_adventure tables in Supabase Dashboard.
5. Run the Development Server
bash
Copy
npm run dev
Open http://localhost:3000 in your browser.
Project Structure
plain
Copy
arena-rising/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── api/                     # API Routes
│   │   │   ├── auth/[...nextauth]/  # NextAuth.js configuration
│   │   │   ├── runs/                # Save/load survival runs
│   │   │   ├── leaderboard/         # Score submissions
│   │   │   ├── profile/           # User profile management
│   │   │   └── adventure/         # Stage progress & energy
│   │   ├── game/                    # Game page (Phaser canvas)
│   │   ├── login/                   # Authentication page
│   │   ├── hub/                     # Main menu / dashboard
│   │   └── layout.tsx               # Root layout with providers
│   ├── components/                  # React UI components
│   │   ├── ui/                     # Buttons, panels, modals
│   │   ├── hud/                    # In-game HUD overlays
│   │   ├── leaderboard/            # Leaderboard display
│   │   └── game/                   # Phaser canvas wrapper
│   ├── game/                        # Phaser 3 game code
│   │   ├── scenes/                 # Game scenes
│   │   │   ├── BootScene.ts        # Asset loading, auth check
│   │   │   ├── PreloadScene.ts     # Loading screen
│   │   │   ├── MainMenuScene.ts    # In-game menu
│   │   │   ├── SurvivalScene.ts    # Survival mode
│   │   │   └── AdventureScene.ts   # Adventure mode
│   │   ├── entities/               # Game objects
│   │   │   ├── Player.ts           # Player character
│   │   │   ├── Enemy.ts            # Base enemy class
│   │   │   ├── Projectile.ts       # Bullets, melee swings
│   │   │   └── Coin.ts             # Collectible coins
│   │   ├── managers/               # Game systems
│   │   │   ├── ChunkManager.ts     # Infinite terrain
│   │   │   ├── SpawnManager.ts     # Enemy spawning
│   │   │   ├── SaveManager.ts      # Auto-save (30s)
│   │   │   └── LeaderboardManager.ts # Score sync
│   │   ├── systems/                # Core mechanics
│   │   │   ├── InputHandler.ts     # Keyboard + mouse
│   │   │   ├── CombatSystem.ts     # Damage calculation
│   │   │   └── UpgradeSystem.ts    # Coin upgrades
│   │   └── config/                 # Game data
│   │       ├── characters.ts       # 6 starter characters
│   │       ├── stages.ts           # 100 adventure stages
│   │       └── constants.ts        # Game balance numbers
│   ├── lib/                         # Utilities
│   │   ├── supabase.ts             # Supabase client
│   │   ├── auth.ts                 # Auth helpers
│   │   └── utils.ts                # General utilities
│   ├── types/                       # TypeScript definitions
│   │   ├── game.ts                 # Game entity types
│   │   ├── database.ts             # Database schema types
│   │   └── api.ts                  # API request/response types
│   └── styles/                      # Global styles
│       └── globals.css             # Tailwind + custom CSS
├── public/
│   └── assets/                      # Game assets (sprites, audio)
│       ├── sprites/                # Character & enemy spritesheets
│       ├── tilesets/               # Terrain tiles
│       ├── ui/                     # UI panels, buttons
│       └── audio/                  # SFX and music
├── supabase/
│   └── migrations/                  # SQL schema files
├── docs/
│   ├── PRD.md                       # Product Requirements
│   ├── TDD.md                       # Technical Design
│   └── Implementation_Plan.md       # Sprint breakdown
├── .env.local.example               # Environment template
├── next.config.js                   # Next.js config
├── tailwind.config.ts               # Tailwind config
├── tsconfig.json                    # TypeScript config
└── package.json
Game Modes
Survival Mode Controls
Table
Key	Action
WASD	Move
Mouse	Aim
Left Click	Attack
Right Click	Special ability
1	Equip Sword
2	Equip Gun
3	Equip Melee
E	Open upgrade menu
Tab	Toggle leaderboard
Esc	Pause
Adventure Mode
Select stages from the hub map
Complete mission objectives to advance
Energy limits attempts (refills over time)
Higher stages = harder enemies + better rewards
Development Roadmap
Table
Phase	Status	Features
v0.1	✅ Complete	Auth, character select, basic survival
v0.2	✅ Complete	Combat, enemies, death flow
v0.3	✅ Complete	Infinite arena, audio, polish
v0.4	✅ Complete	Backend integration, leaderboard
v0.5	✅ Complete	Adventure mode (100 stages)
v0.6	✅ Complete	Upgrade system, shop
v1.0	🚧 In Progress	Bug fixes, performance, launch
v1.1	📋 Planned	Daily quests, achievements, friends
v1.2	📋 Planned	Co-op mode, PvP arena, new characters
v2.0	📋 Planned	Guilds, tournaments, mobile app
Deployment
Deploy to Vercel
bash
Copy
npm i -g vercel
vercel --prod
Or connect your GitHub repo to Vercel for automatic deployments.
Environment Variables for Production
Set the same variables from .env.local in Vercel Dashboard → Project Settings → Environment Variables.
Important: Use production OAuth credentials (different from development).
Supabase Production Checklist
[ ] Enable Row Level Security (RLS) on all tables
[ ] Set up proper policies for user data access
[ ] Enable Realtime on leaderboard tables
[ ] Configure backup schedule
[ ] Monitor usage dashboard weekly
Environment Variables
Table
Variable	Required	Description
NEXTAUTH_URL	Yes	Your app URL (http://localhost:3000 for dev)
NEXTAUTH_SECRET	Yes	Random string for JWT encryption
GOOGLE_CLIENT_ID	No*	Google OAuth app ID
GOOGLE_CLIENT_SECRET	No*	Google OAuth app secret
DISCORD_CLIENT_ID	No*	Discord OAuth app ID
DISCORD_CLIENT_SECRET	No*	Discord OAuth app secret
NEXT_PUBLIC_SUPABASE_URL	Yes	Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY	Yes	Supabase public anon key
SUPABASE_SERVICE_ROLE_KEY	Yes	Supabase service role key
*At least one OAuth provider required for authentication.
Contributing
This is a solo learning project, but feedback is welcome!
Fork the repository
Create a feature branch (git checkout -b feature/amazing-feature)
Commit your changes (git commit -m 'Add amazing feature')
Push to the branch (git push origin feature/amazing-feature)
Open a Pull Request
Asset Contributions
All game assets must be CC0 or CC-BY licensed
Include attribution in docs/ATTRIBUTION.md
Pixel art style preferred (16-bit aesthetic)
License
This project is open source under the MIT License.
Game assets from third-party sources retain their original licenses (see docs/ATTRIBUTION.md).
Acknowledgments
Phaser 3 — Game engine
Next.js — React framework
Supabase — Database & realtime
Vercel — Hosting
OpenGameArt — Free game assets
Kenney.nl — Free UI and icon assets
Built with zero budget, infinite ambition. 🎮