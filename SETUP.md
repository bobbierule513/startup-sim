# Setup Guide - Startup Simulator

This guide will walk you through setting up the Startup Simulator from scratch.

## Prerequisites

Before you begin, make sure you have:

- Node.js 18 or higher installed
- npm (comes with Node.js)
- A Supabase account (sign up at https://supabase.com - free tier is fine)

## Step-by-Step Setup

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd startup-sim

# Install dependencies
npm install
```

This will install all required packages including Next.js, React, Supabase client, and Recharts.

### 2. Create a Supabase Project

1. Go to https://supabase.com and sign in
2. Click "New Project"
3. Fill in:
   - **Project name**: startup-sim (or whatever you prefer)
   - **Database password**: Create a strong password (save it!)
   - **Region**: Choose one close to you
4. Click "Create new project"
5. Wait 2-3 minutes for the project to be created

### 3. Get Your Supabase Credentials

Once your project is ready:

1. Click on the "Settings" icon (gear) in the left sidebar
2. Click "API" in the settings menu
3. You'll see two important values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon/public key** (a long string starting with `eyJ...`)

### 4. Configure Environment Variables

```bash
# Copy the example env file
cp .env.local.example .env.local

# Open .env.local in your editor
nano .env.local
```

Replace the placeholder values with your actual Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 5. Set Up the Database

1. In your Supabase dashboard, click "SQL Editor" in the left sidebar
2. Click "New query"
3. Copy the entire contents of `/database/migration.sql` from this project
4. Paste it into the SQL editor
5. Click "Run" (or press Cmd/Ctrl + Enter)
6. You should see "Success. No rows returned" - this is correct!

This creates:

- `game_states` table (stores current game for each user)
- `quarterly_history` table (stores historical data for charts)
- All necessary indexes
- Row Level Security policies (users can only access their own data)

### 6. Configure Supabase Authentication

1. In Supabase dashboard, go to "Authentication" → "Providers"
2. Make sure "Email" is enabled (it should be by default)
3. Optional: Under "Authentication" → "Email Templates", you can customize the confirmation email

**For testing purposes**, you may want to disable email confirmation:

1. Go to "Authentication" → "Providers"
2. Click on "Email"
3. Toggle "Confirm email" to OFF
4. Click "Save"

This allows immediate login without needing to confirm email addresses (good for development).

### 7. Run the Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

You should see the login page!

### 8. Create Your First Account

1. Click "Sign up" on the login page
2. Enter any email and password (minimum 6 characters)
3. If email confirmation is enabled, check your email for the confirmation link
4. If email confirmation is disabled, you'll be logged in immediately
5. You'll be redirected to the game!

## Verifying the Setup

To make sure everything is working:

1. **Test authentication**: Create an account and log in
2. **Test game creation**: You should see Year 1 Quarter 1 with initial values
3. **Test quarter advancement**: Make some decisions and click "Advance to Next Quarter"
4. **Test persistence**: Refresh the page - your game state should be saved
5. **Test logout**: Click logout and log back in - game should still be there
