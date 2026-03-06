// Simulation constants
const INDUSTRY_AVG_SALARY = 30000 // per quarter
const COMPETITORS = 2 // fixed
const NEW_HIRE_COST = 5000
const QUALITY_INCREASE_PER_ENGINEER = 0.5
const MAX_QUALITY = 100

export interface GameState {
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
}

export interface PlayerDecisions {
  unit_price: number
  new_engineers: number
  new_sales: number
  salary_percentage: number
}

export function getInitialState(): GameState {
  return {
    quarter: 1,
    year: 1,
    cash: 1000000,
    engineers: 4,
    sales_staff: 2,
    product_quality: 50,
    revenue: 0,
    net_income: 0,
    unit_price: 10000,
    salary_percentage: 100,
    game_over: false,
    is_winner: false,
    cumulative_profit: 0,
  }
}

export function advanceQuarter(
  currentState: GameState,
  decisions: PlayerDecisions
): GameState {
  // Create new state object
  let newState = { ...currentState }

  // Update salary percentage
  newState.salary_percentage = decisions.salary_percentage

  // Update unit price
  newState.unit_price = decisions.unit_price

  // Calculate hiring costs
  const new_hires = decisions.new_engineers + decisions.new_sales
  const hiring_cost = new_hires * NEW_HIRE_COST

  // Deduct hiring cost from cash
  newState.cash -= hiring_cost

  // Update headcount
  newState.engineers += decisions.new_engineers
  newState.sales_staff += decisions.new_sales

  // Calculate product quality
  newState.product_quality = Math.min(
    MAX_QUALITY,
    newState.product_quality + newState.engineers * QUALITY_INCREASE_PER_ENGINEER
  )

  // Calculate salary cost per person
  const salary_cost_per_person = (newState.salary_percentage / 100) * INDUSTRY_AVG_SALARY

  // Calculate market demand
  const market_demand = Math.max(
    0,
    newState.product_quality * 10 - newState.unit_price * 0.0001
  )

  // Calculate units sold
  const units_sold = Math.floor(market_demand * newState.sales_staff * 0.5)

  // Calculate revenue
  newState.revenue = newState.unit_price * units_sold

  // Calculate total payroll
  const total_payroll =
    salary_cost_per_person * (newState.engineers + newState.sales_staff)

  // Calculate net income
  newState.net_income = newState.revenue - total_payroll

  // Update cash
  newState.cash += newState.net_income

  // Update cumulative profit
  newState.cumulative_profit += newState.net_income

  // Advance quarter
  newState.quarter += 1
  if (newState.quarter > 4) {
    newState.quarter = 1
    newState.year += 1
  }

  // Check win/lose conditions
  if (newState.cash <= 0) {
    newState.game_over = true
    newState.is_winner = false
    newState.cash = 0 // Ensure cash doesn't go negative
  } else if (newState.year > 10) {
    newState.game_over = true
    newState.is_winner = true
  }

  return newState
}
