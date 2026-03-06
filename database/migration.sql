-- Startup Simulator Database Schema

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS quarterly_history;
DROP TABLE IF EXISTS game_states;

-- Create game_states table
CREATE TABLE game_states (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quarter INTEGER NOT NULL DEFAULT 1,
  year INTEGER NOT NULL DEFAULT 1,
  cash DECIMAL NOT NULL DEFAULT 1000000,
  engineers INTEGER NOT NULL DEFAULT 4,
  sales_staff INTEGER NOT NULL DEFAULT 2,
  product_quality DECIMAL NOT NULL DEFAULT 50,
  revenue DECIMAL NOT NULL DEFAULT 0,
  net_income DECIMAL NOT NULL DEFAULT 0,
  unit_price DECIMAL NOT NULL DEFAULT 10000,
  salary_percentage INTEGER NOT NULL DEFAULT 100,
  game_over BOOLEAN NOT NULL DEFAULT FALSE,
  is_winner BOOLEAN NOT NULL DEFAULT FALSE,
  cumulative_profit DECIMAL NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Create quarterly_history table
CREATE TABLE quarterly_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_state_id UUID NOT NULL REFERENCES game_states(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quarter INTEGER NOT NULL,
  year INTEGER NOT NULL,
  cash DECIMAL NOT NULL,
  revenue DECIMAL NOT NULL,
  net_income DECIMAL NOT NULL,
  engineers INTEGER NOT NULL,
  sales_staff INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX idx_game_states_user_id ON game_states(user_id);
CREATE INDEX idx_quarterly_history_user_id ON quarterly_history(user_id);
CREATE INDEX idx_quarterly_history_game_state_id ON quarterly_history(game_state_id);

-- Enable Row Level Security
ALTER TABLE game_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE quarterly_history ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own game state" ON game_states;
DROP POLICY IF EXISTS "Users can insert own game state" ON game_states;
DROP POLICY IF EXISTS "Users can update own game state" ON game_states;
DROP POLICY IF EXISTS "Users can delete own game state" ON game_states;
DROP POLICY IF EXISTS "Users can view own history" ON quarterly_history;
DROP POLICY IF EXISTS "Users can insert own history" ON quarterly_history;

-- Create RLS policies for game_states
CREATE POLICY "Users can view own game state"
  ON game_states FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own game state"
  ON game_states FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own game state"
  ON game_states FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own game state"
  ON game_states FOR DELETE
  USING (auth.uid() = user_id);

-- Create RLS policies for quarterly_history
CREATE POLICY "Users can view own history"
  ON quarterly_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own history"
  ON quarterly_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Add comments for documentation
COMMENT ON TABLE game_states IS 'Stores the current game state for each user';
COMMENT ON TABLE quarterly_history IS 'Historical record of quarterly performance for charts and analysis';
COMMENT ON COLUMN game_states.product_quality IS 'Quality score from 0-100, increases with engineers';
COMMENT ON COLUMN game_states.salary_percentage IS 'Salary as percentage of industry average (100 = $30k/quarter)';
COMMENT ON COLUMN game_states.cumulative_profit IS 'Total profit/loss across all quarters played';
