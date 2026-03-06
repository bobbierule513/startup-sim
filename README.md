# Startup Simulator

A single-player, turn-based startup business simulation game built with Next.js and Supabase. Players make quarterly decisions about pricing, hiring, and salaries while trying to reach Year 10 with positive cash flow.

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL database, Authentication)
- **Charts**: Recharts
- **Deployment**: Vercel (recommended)

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- A Supabase account (free tier works)

### Installation

1. **Clone the repository**

```bash
git clone <repository-url>
cd startup-sim
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up Supabase**
   - Create a new project at https://supabase.com
   - Go to Project Settings → API
   - Copy the Project URL and anon/public key

4. **Configure environment variables**

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

5. **Set up database tables**
   Run this SQL in the Supabase SQL Editor:

```sql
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

-- Create indexes
CREATE INDEX idx_game_states_user_id ON game_states(user_id);
CREATE INDEX idx_quarterly_history_user_id ON quarterly_history(user_id);
CREATE INDEX idx_quarterly_history_game_state_id ON quarterly_history(game_state_id);

-- Enable Row Level Security
ALTER TABLE game_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE quarterly_history ENABLE ROW LEVEL SECURITY;

-- Create policies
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

CREATE POLICY "Users can view own history"
  ON quarterly_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own history"
  ON quarterly_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);
```

6. **Run the development server**

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## What Was Built

### Core Features (100% Complete)

1. **Authentication and Session Persistence** ✅
   - Email/password authentication via Supabase Auth
   - Game state persisted server-side in PostgreSQL
   - Survives page reload and maintains session

2. **Quarterly Decision Panel** ✅
   - Set unit price for products
   - Hire new engineers (improves product quality)
   - Hire new sales staff (increases units sold)
   - Adjust salary as percentage of industry average (100% default)
   - Visual feedback for hiring costs

3. **Advance Turn** ✅
   - POST /api/advance endpoint
   - Server-side simulation execution (client never computes outcomes)
   - State persistence to database
   - Immediate UI updates

4. **Dashboard** ✅
   - Current metrics: cash, revenue, net income, headcount by role
   - Current quarter and year display
   - Last 4 quarters shown as interactive chart (Recharts)
   - Additional stats: product quality, unit price, salary %, cumulative profit

5. **Office Visualization** ✅
   - Visual grid representation of office space
   - Desks fill as headcount grows
   - Empty desks remain visible
   - Engineering (blue) and Sales (green) visually distinct
   - Dynamic capacity calculation
   - Utilization percentage

6. **Win and Lose States** ✅
   - Game ends when cash reaches $0 (lose)
   - Game ends when reaching Year 10 with positive cash (win)
   - Win state shows cumulative profit
   - Both states offer "New Game" option

### Simulation Model (Exactly As Specified)

All formulas implemented server-side in `/lib/simulation.ts`:

**Initial State:**

- Cash: $1,000,000
- Engineers: 4
- Sales staff: 2
- Product quality: 50
- Competitors: 2 (fixed)

**Per Quarter Calculations:**

- Industry avg salary: $30,000/quarter
- Salary cost/person: `salary_pct / 100 * 30,000`
- Product quality: `quality += engineers * 0.5` (capped at 100)
- Market demand: `quality * 10 - price * 0.0001` (floor 0)
- Units sold: `demand * sales_staff * 0.5` (integer)
- Revenue: `price * units`
- Total payroll: `salary_cost * (engineers + sales_staff)`
- Net income: `revenue - total_payroll`
- Cash end of quarter: `cash + net_income`
- New hire cost: `new_hires * 5,000` (one-time, deducted immediately)

### API Design

Three clean, RESTful endpoints:

- **POST /api/init** - Initialize or reset game state
- **POST /api/advance** - Submit decisions and advance quarter
- **GET /api/state** - Retrieve current state and history

All endpoints:

- Require authentication (Bearer token)
- Return JSON responses
- Handle errors gracefully
- Are server-authoritative (clients never compute outcomes)

### Data Model

**game_states table:**

- Stores current game state per user
- One record per user (UNIQUE constraint)
- Tracks all simulation variables
- Includes game_over and is_winner flags

**quarterly_history table:**

- Historical snapshots of each quarter
- Links to game_state_id
- Used for chart/table display
- Automatically cleaned on game reset

**Row Level Security:**

- Users can only access their own data
- Enforced at database level

## Known Issues

1. **No input validation for extremely large numbers** - Could add reasonable limits (e.g., max price, max hires)
2. **Chart appears empty for first 3 quarters** - History builds up over time
3. **No loading states during API calls** - Could add skeleton loaders
4. **Email confirmation required for new signups** - Default Supabase behavior; could disable for testing
5. **No graceful handling of concurrent sessions** - Same user in multiple tabs may cause state desync

## Architecture Decisions

### Why Next.js App Router?

- Server-side rendering for better SEO
- API routes co-located with frontend
- Built-in TypeScript support
- Simple deployment to Vercel

### Why Supabase?

- Handles auth out of the box
- PostgreSQL database with full SQL power
- Real-time subscriptions available (not used but could be)
- Free tier sufficient for assignment

### Why Server-Side Simulation?

- As required: "Clients must not compute simulation outcomes"
- Prevents cheating
- Single source of truth
- Easier to modify formulas

### Component Structure

- Each major UI section is a separate component
- Game logic isolated in `/lib/simulation.ts`
- API routes in `/app/api/*`
- Clean separation of concerns

## Future Improvements

Given more time, I would:

1. **Add comprehensive input validation** - Both client and server side
2. **Implement undo/redo** - Store decision history
3. **Add tutorial mode** - Guided first playthrough
4. **Optimize mobile UX** - Better touch targets, responsive charts
5. **Add animations** - Smooth transitions between quarters
6. **Implement achievements** - Gamification elements
7. **Add export functionality** - Download game data as CSV
8. **Create difficulty settings** - Easy/medium/hard modes
9. **Add more robust error handling** - Retry logic, offline support
10. **Write comprehensive tests** - Unit tests for simulation, E2E tests for flows

## Testing the Game

1. Sign up with any email/password
2. Game starts at Year 1 Quarter 1
3. Try different strategies:
   - **Low cost leader**: Keep prices low, minimal hiring
   - **High quality**: Hire many engineers early
   - **Sales-driven**: Balance engineers with aggressive sales hiring
   - **Conservative**: Maintain high cash reserves
4. Watch the dashboard metrics after each turn
5. Aim to reach Year 10 without running out of cash!

## Deployment

### Vercel (Recommended)

```bash
npm run build
# Deploy to Vercel via CLI or GitHub integration
```

### Environment Variables (Production)

Set these in your deployment platform:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## License

This project was created as a take-home assignment for a fullstack engineering position.

---
