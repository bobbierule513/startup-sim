import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getInitialState } from "@/lib/simulation";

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

    // Create Supabase client with auth token in headers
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

    // Check if user already has a game state
    const { data: existingState, error: queryError } = await supabase
      .from("game_states")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

    const initialState = getInitialState();

    if (existingState) {
      // Delete old history
      await supabase
        .from("quarterly_history")
        .delete()
        .eq("game_state_id", existingState.id);

      // Update existing state
      const { error: updateError } = await supabase
        .from("game_states")
        .update({
          quarter: initialState.quarter,
          year: initialState.year,
          cash: initialState.cash,
          engineers: initialState.engineers,
          sales_staff: initialState.sales_staff,
          product_quality: initialState.product_quality,
          revenue: initialState.revenue,
          net_income: initialState.net_income,
          unit_price: initialState.unit_price,
          salary_percentage: initialState.salary_percentage,
          game_over: initialState.game_over,
          is_winner: initialState.is_winner,
          cumulative_profit: initialState.cumulative_profit,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingState.id);

      if (updateError) {
        console.error("Update error:", updateError);
        return NextResponse.json(
          { error: "Failed to reset game", details: updateError.message },
          { status: 500 },
        );
      }
    } else {
      // Create new game state
      const { error: insertError } = await supabase.from("game_states").insert({
        user_id: user.id,
        quarter: initialState.quarter,
        year: initialState.year,
        cash: initialState.cash,
        engineers: initialState.engineers,
        sales_staff: initialState.sales_staff,
        product_quality: initialState.product_quality,
        revenue: initialState.revenue,
        net_income: initialState.net_income,
        unit_price: initialState.unit_price,
        salary_percentage: initialState.salary_percentage,
        game_over: initialState.game_over,
        is_winner: initialState.is_winner,
        cumulative_profit: initialState.cumulative_profit,
      });

      if (insertError) {
        console.error("Supabase insert error:", insertError);
        return NextResponse.json(
          { error: "Failed to create game", details: insertError.message },
          { status: 500 },
        );
      }
    }

    return NextResponse.json({ success: true, state: initialState });
  } catch (error) {
    console.error("Error in init endpoint:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
