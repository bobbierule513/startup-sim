import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { advanceQuarter, PlayerDecisions } from "@/lib/simulation";

export async function POST(request: NextRequest) {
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
      .single();

    if (stateError || !gameState) {
      console.error("State error:", stateError);
      return NextResponse.json(
        { error: "Game state not found" },
        { status: 404 },
      );
    }

    // Check if game is already over
    if (gameState.game_over) {
      return NextResponse.json(
        { error: "Game is already over" },
        { status: 400 },
      );
    }

    // Parse decisions from request
    const body = await request.json();
    const decisions: PlayerDecisions = {
      unit_price: body.unit_price,
      new_engineers: body.new_engineers,
      new_sales: body.new_sales,
      salary_percentage: body.salary_percentage,
    };

    // Validate decisions
    if (
      decisions.unit_price < 0 ||
      decisions.new_engineers < 0 ||
      decisions.new_sales < 0 ||
      decisions.salary_percentage < 0
    ) {
      return NextResponse.json({ error: "Invalid decisions" }, { status: 400 });
    }

    // Run simulation
    const newState = advanceQuarter(gameState, decisions);

    // Update game state
    const { error: updateError } = await supabase
      .from("game_states")
      .update({
        quarter: newState.quarter,
        year: newState.year,
        cash: newState.cash,
        engineers: newState.engineers,
        sales_staff: newState.sales_staff,
        product_quality: newState.product_quality,
        revenue: newState.revenue,
        net_income: newState.net_income,
        unit_price: newState.unit_price,
        salary_percentage: newState.salary_percentage,
        game_over: newState.game_over,
        is_winner: newState.is_winner,
        cumulative_profit: newState.cumulative_profit,
        updated_at: new Date().toISOString(),
      })
      .eq("id", gameState.id);

    if (updateError) {
      console.error("Error updating game state:", updateError);
      return NextResponse.json(
        { error: "Failed to update game state", details: updateError.message },
        { status: 500 },
      );
    }

    // Save to quarterly history
    const { error: historyError } = await supabase
      .from("quarterly_history")
      .insert({
        game_state_id: gameState.id,
        user_id: user.id,
        quarter: newState.quarter,
        year: newState.year,
        cash: newState.cash,
        revenue: newState.revenue,
        net_income: newState.net_income,
        engineers: newState.engineers,
        sales_staff: newState.sales_staff,
      });

    if (historyError) {
      console.error("Error saving history:", historyError);
    }

    return NextResponse.json({ success: true, state: newState });
  } catch (error) {
    console.error("Error in advance endpoint:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
