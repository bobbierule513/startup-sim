'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { GameState } from '@/lib/simulation'
import Dashboard from '@/components/Dashboard'
import DecisionPanel from '@/components/DecisionPanel'
import OfficeVisualization from '@/components/OfficeVisualization'
import GameOver from '@/components/GameOver'

export default function GamePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [history, setHistory] = useState<any[]>([])
  const [session, setSession] = useState<any>(null)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      router.push('/')
      return
    }
    setSession(session)
    await loadGameState(session.access_token)
  }

  const loadGameState = async (token: string) => {
    try {
      const response = await fetch('/api/state', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setGameState(data.state)
        setHistory(data.history)
      } else if (response.status === 404) {
        // Initialize new game
        await initGame(token)
      }
    } catch (error) {
      console.error('Error loading game state:', error)
    } finally {
      setLoading(false)
    }
  }

  const initGame = async (token: string) => {
    try {
      const response = await fetch('/api/init', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setGameState(data.state)
        setHistory([])
      }
    } catch (error) {
      console.error('Error initializing game:', error)
    }
  }

  const handleAdvance = async (decisions: any) => {
    if (!session || !gameState) return

    try {
      const response = await fetch('/api/advance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify(decisions)
      })

      if (response.ok) {
        const data = await response.json()
        setGameState(data.state)
        
        // Reload history
        await loadGameState(session.access_token)
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to advance turn')
      }
    } catch (error) {
      console.error('Error advancing turn:', error)
      alert('Failed to advance turn')
    }
  }

  const handleReset = async () => {
    if (!session) return

    if (confirm('Are you sure you want to start a new game? This will reset all progress.')) {
      await initGame(session.access_token)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  if (!gameState) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl">Error loading game</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">
              Startup Simulator
            </h1>
            <div className="flex gap-4">
              <button
                onClick={handleReset}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                New Game
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {gameState.game_over ? (
          <GameOver
            isWinner={gameState.is_winner}
            cumulativeProfit={gameState.cumulative_profit}
            onReset={handleReset}
          />
        ) : (
          <div className="space-y-6">
            {/* Dashboard */}
            <Dashboard gameState={gameState} history={history} />

            {/* Office Visualization */}
            <OfficeVisualization
              engineers={gameState.engineers}
              salesStaff={gameState.sales_staff}
            />

            {/* Decision Panel */}
            <DecisionPanel
              currentPrice={gameState.unit_price}
              currentSalary={gameState.salary_percentage}
              onAdvance={handleAdvance}
            />
          </div>
        )}
      </main>
    </div>
  )
}
