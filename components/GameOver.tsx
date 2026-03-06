interface GameOverProps {
  isWinner: boolean
  cumulativeProfit: number
  onReset: () => void
}

export default function GameOver({
  isWinner,
  cumulativeProfit,
  onReset,
}: GameOverProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="bg-white rounded-lg shadow-xl p-12 max-w-lg text-center">
        {isWinner ? (
          <>
            <div className="mb-6">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
                <svg
                  className="w-12 h-12 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h2 className="text-4xl font-bold text-gray-900 mb-2">
                Congratulations! 🎉
              </h2>
              <p className="text-xl text-gray-600">You've reached Year 10!</p>
            </div>

            <div className="bg-green-50 rounded-lg p-6 mb-8">
              <div className="text-sm font-medium text-green-700 mb-2">
                Total Profit Over 10 Years
              </div>
              <div className="text-4xl font-bold text-green-900">
                {formatCurrency(cumulativeProfit)}
              </div>
            </div>

            <div className="space-y-3 text-left bg-gray-50 rounded-lg p-6 mb-8">
              <p className="text-gray-700">
                <span className="font-semibold">Achievement Unlocked:</span> You successfully built and scaled a startup over 10 years!
              </p>
              <p className="text-gray-600 text-sm">
                Your careful management of pricing, hiring, and salaries kept your company profitable and growing through 40 quarters of business.
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="mb-6">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-4">
                <svg
                  className="w-12 h-12 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <h2 className="text-4xl font-bold text-gray-900 mb-2">
                Game Over
              </h2>
              <p className="text-xl text-gray-600">Your startup ran out of cash</p>
            </div>

            <div className="bg-red-50 rounded-lg p-6 mb-8">
              <div className="text-sm font-medium text-red-700 mb-2">
                Final Profit/Loss
              </div>
              <div className={`text-4xl font-bold ${cumulativeProfit >= 0 ? 'text-green-900' : 'text-red-900'}`}>
                {formatCurrency(cumulativeProfit)}
              </div>
            </div>

            <div className="space-y-3 text-left bg-gray-50 rounded-lg p-6 mb-8">
              <p className="text-gray-700">
                <span className="font-semibold">What went wrong?</span>
              </p>
              <ul className="text-gray-600 text-sm space-y-2 list-disc list-inside">
                <li>Consider adjusting your pricing strategy</li>
                <li>Balance hiring with cash flow</li>
                <li>Watch your burn rate and runway</li>
                <li>Build product quality before scaling sales</li>
              </ul>
            </div>
          </>
        )}

        <button
          onClick={onReset}
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-md hover:bg-blue-700 transition font-medium text-lg"
        >
          Start New Game
        </button>
      </div>
    </div>
  )
}
