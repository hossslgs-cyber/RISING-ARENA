-- Arena Rising initial schema (apply when Supabase is configured)

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY,
  username TEXT NOT NULL DEFAULT 'Warrior',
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

CREATE TABLE IF NOT EXISTS survival_runs (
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
