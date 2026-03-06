import { GameState } from '@/lib/simulation'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface DashboardProps {
  gameState: GameState
  history: any[]
}

export default function Dashboard({ gameState, history }: DashboardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const chartData = history.map((h) => ({
    period: `Y${h.year} Q${h.quarter}`,
    cash: h.cash,
    revenue: h.revenue,
    netIncome: h.net_income,
  }))

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Dashboard - Year {gameState.year}, Quarter {gameState.quarter}
        </h2>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-sm font-medium text-green-700">Cash on Hand</div>
            <div className="text-2xl font-bold text-green-900 mt-1">
              {formatCurrency(gameState.cash)}
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-sm font-medium text-blue-700">Revenue</div>
            <div className="text-2xl font-bold text-blue-900 mt-1">
              {formatCurrency(gameState.revenue)}
            </div>
          </div>

          <div className={`${gameState.net_income >= 0 ? 'bg-emerald-50' : 'bg-red-50'} p-4 rounded-lg`}>
            <div className={`text-sm font-medium ${gameState.net_income >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
              Net Income
            </div>
            <div className={`text-2xl font-bold ${gameState.net_income >= 0 ? 'text-emerald-900' : 'text-red-900'} mt-1`}>
              {formatCurrency(gameState.net_income)}
            </div>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-sm font-medium text-purple-700">Headcount</div>
            <div className="text-2xl font-bold text-purple-900 mt-1">
              {gameState.engineers + gameState.sales_staff}
            </div>
            <div className="text-xs text-purple-600 mt-1">
              {gameState.engineers} Eng, {gameState.sales_staff} Sales
            </div>
          </div>
        </div>
      </div>

      {/* Historical Chart */}
      {chartData.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Last 4 Quarters</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              <Legend />
              <Line type="monotone" dataKey="cash" stroke="#10b981" name="Cash" />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" name="Revenue" />
              <Line type="monotone" dataKey="netIncome" stroke="#8b5cf6" name="Net Income" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Additional Stats */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Product Quality:</span>
            <span className="ml-2 font-semibold">{gameState.product_quality.toFixed(1)}/100</span>
          </div>
          <div>
            <span className="text-gray-600">Unit Price:</span>
            <span className="ml-2 font-semibold">{formatCurrency(gameState.unit_price)}</span>
          </div>
          <div>
            <span className="text-gray-600">Salary %:</span>
            <span className="ml-2 font-semibold">{gameState.salary_percentage}%</span>
          </div>
          <div>
            <span className="text-gray-600">Cumulative Profit:</span>
            <span className={`ml-2 font-semibold ${gameState.cumulative_profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(gameState.cumulative_profit)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
