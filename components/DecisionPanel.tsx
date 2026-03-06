import { useState, FormEvent } from 'react'

interface DecisionPanelProps {
  currentPrice: number
  currentSalary: number
  onAdvance: (decisions: {
    unit_price: number
    new_engineers: number
    new_sales: number
    salary_percentage: number
  }) => void
}

export default function DecisionPanel({
  currentPrice,
  currentSalary,
  onAdvance,
}: DecisionPanelProps) {
  const [unitPrice, setUnitPrice] = useState(currentPrice)
  const [newEngineers, setNewEngineers] = useState(0)
  const [newSales, setNewSales] = useState(0)
  const [salaryPercentage, setSalaryPercentage] = useState(currentSalary)
  const [processing, setProcessing] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setProcessing(true)

    await onAdvance({
      unit_price: unitPrice,
      new_engineers: newEngineers,
      new_sales: newSales,
      salary_percentage: salaryPercentage,
    })

    // Reset hiring inputs
    setNewEngineers(0)
    setNewSales(0)
    setProcessing(false)
  }

  const hiringCost = (newEngineers + newSales) * 5000

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">
        Quarterly Decisions
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Unit Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Unit Price ($)
            </label>
            <input
              type="number"
              value={unitPrice}
              onChange={(e) => setUnitPrice(Number(e.target.value))}
              min="0"
              step="100"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Price per unit sold to customers
            </p>
          </div>

          {/* Salary Percentage */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Salary (% of industry avg)
            </label>
            <input
              type="number"
              value={salaryPercentage}
              onChange={(e) => setSalaryPercentage(Number(e.target.value))}
              min="0"
              step="5"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Industry average is $30,000/quarter
            </p>
          </div>

          {/* New Engineers */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Hire Engineers
            </label>
            <input
              type="number"
              value={newEngineers}
              onChange={(e) => setNewEngineers(Number(e.target.value))}
              min="0"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Improves product quality
            </p>
          </div>

          {/* New Sales */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Hire Sales Staff
            </label>
            <input
              type="number"
              value={newSales}
              onChange={(e) => setNewSales(Number(e.target.value))}
              min="0"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Increases units sold
            </p>
          </div>
        </div>

        {/* Hiring Cost Summary */}
        {hiringCost > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <div className="flex items-center">
              <svg
                className="h-5 w-5 text-yellow-400 mr-2"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <div>
                <p className="text-sm font-medium text-yellow-800">
                  One-time hiring cost: ${hiringCost.toLocaleString()}
                </p>
                <p className="text-xs text-yellow-700 mt-1">
                  This will be deducted from your cash before the quarter runs
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={processing}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition disabled:bg-blue-300 disabled:cursor-not-allowed font-medium text-lg"
        >
          {processing ? 'Processing...' : 'Advance to Next Quarter'}
        </button>
      </form>
    </div>
  )
}
