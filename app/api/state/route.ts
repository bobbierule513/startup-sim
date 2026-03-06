import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(request: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

    // Get the authorization header
    const authHeader = request.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.replace("Bearer ", "");

    // Create Supabase client with auth token
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });

    // Verify the user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get current game state
    const { data: gameState, error: stateError } = await supabase
      .from("game_states")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (stateError) {
      console.error("State error:", stateError);
      return NextResponse.json(
        { error: "Failed to fetch game state", details: stateError.message },
        { status: 500 },
      );
    }

    if (!gameState) {
      return NextResponse.json(
        { error: "Game state not found" },
        { status: 404 },
      );
    }

    // Get quarterly history (last 4 quarters)
    const { data: history, error: historyError } = await supabase
      .from("quarterly_history")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(4);

    if (historyError) {
      console.error("Error fetching history:", historyError);
    }

    return NextResponse.json({
      state: gameState,
      history: history ? history.reverse() : [],
    });
  } catch (error) {
    console.error("Error in state endpoint:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
