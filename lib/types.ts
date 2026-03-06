export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      game_states: {
        Row: {
          id: string
          user_id: string
          quarter: number
          year: number
          cash: number
          engineers: number
          sales_staff: number
          product_quality: number
          revenue: number
          net_income: number
          unit_price: number
          salary_percentage: number
          game_over: boolean
          is_winner: boolean
          cumulative_profit: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          quarter?: number
          year?: number
          cash?: number
          engineers?: number
          sales_staff?: number
          product_quality?: number
          revenue?: number
          net_income?: number
          unit_price?: number
          salary_percentage?: number
          game_over?: boolean
          is_winner?: boolean
          cumulative_profit?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          quarter?: number
          year?: number
          cash?: number
          engineers?: number
          sales_staff?: number
          product_quality?: number
          revenue?: number
          net_income?: number
          unit_price?: number
          salary_percentage?: number
          game_over?: boolean
          is_winner?: boolean
          cumulative_profit?: number
          created_at?: string
          updated_at?: string
        }
      }
      quarterly_history: {
        Row: {
          id: string
          game_state_id: string
          user_id: string
          quarter: number
          year: number
          cash: number
          revenue: number
          net_income: number
          engineers: number
          sales_staff: number
          created_at: string
        }
        Insert: {
          id?: string
          game_state_id: string
          user_id: string
          quarter: number
          year: number
          cash: number
          revenue: number
          net_income: number
          engineers: number
          sales_staff: number
          created_at?: string
        }
        Update: {
          id?: string
          game_state_id?: string
          user_id?: string
          quarter?: number
          year?: number
          cash?: number
          revenue?: number
          net_income?: number
          engineers?: number
          sales_staff?: number
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
