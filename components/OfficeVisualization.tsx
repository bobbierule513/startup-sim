interface OfficeVisualizationProps {
  engineers: number
  salesStaff: number
}

export default function OfficeVisualization({
  engineers,
  salesStaff,
}: OfficeVisualizationProps) {
  // Calculate total desks to show (show some empty capacity)
  const totalHeadcount = engineers + salesStaff
  const maxDesks = Math.max(20, Math.ceil(totalHeadcount * 1.5))

  // Calculate how many desks each type occupies
  const engineerDesks = engineers
  const salesDesks = salesStaff
  const emptyDesks = maxDesks - totalHeadcount

  const renderDesk = (type: 'engineer' | 'sales' | 'empty', index: number) => {
    let bgColor = 'bg-gray-200'
    let icon = null

    if (type === 'engineer') {
      bgColor = 'bg-blue-500'
      icon = (
        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
        </svg>
      )
    } else if (type === 'sales') {
      bgColor = 'bg-green-500'
      icon = (
        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
        </svg>
      )
    }

    return (
      <div
        key={`${type}-${index}`}
        className={`${bgColor} rounded-lg p-3 flex items-center justify-center transition-all duration-300 hover:scale-105`}
        style={{ aspectRatio: '1/1' }}
      >
        {icon}
      </div>
    )
  }

  const desks = []
  
  // Add engineer desks
  for (let i = 0; i < engineerDesks; i++) {
    desks.push(renderDesk('engineer', i))
  }
  
  // Add sales desks
  for (let i = 0; i < salesDesks; i++) {
    desks.push(renderDesk('sales', i))
  }
  
  // Add empty desks
  for (let i = 0; i < emptyDesks; i++) {
    desks.push(renderDesk('empty', i))
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Office Space</h2>

      {/* Legend */}
      <div className="flex gap-6 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
            </svg>
          </div>
          <span className="text-sm font-medium text-gray-700">
            Engineering ({engineers})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-green-500 rounded flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
            </svg>
          </div>
          <span className="text-sm font-medium text-gray-700">
            Sales ({salesStaff})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gray-200 rounded"></div>
          <span className="text-sm font-medium text-gray-700">
            Available ({emptyDesks})
          </span>
        </div>
      </div>

      {/* Office Grid */}
      <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
        {desks}
      </div>

      {/* Stats */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-600">
          <span className="font-medium">Total Headcount:</span> {totalHeadcount} people
          <span className="mx-2">•</span>
          <span className="font-medium">Capacity:</span> {maxDesks} desks
          <span className="mx-2">•</span>
          <span className="font-medium">Utilization:</span> {Math.round((totalHeadcount / maxDesks) * 100)}%
        </div>
      </div>
    </div>
  )
}
