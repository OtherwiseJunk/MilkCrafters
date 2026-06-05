import { describe, it, expect } from 'vitest'
import { calculateProfit, filterAndRankRecipes } from './profitCalc'
import type { Recipe, MarketData } from '../types'

const basicRecipe: Recipe = {
  id: 1, job: 8, result: 100, yields: 1, recipeLevel: 90,
  ingredients: [{ id: 200, amount: 2 }, { id: 201, amount: 1 }],
}
const basicMarket: MarketData = {
  100: { minPriceNQ: 1000, minPriceHQ: 0, nqSaleVelocity: 4, hqSaleVelocity: 1, averagePriceNQ: 1050, averagePriceHQ: 0 },
  200: { minPriceNQ: 100, minPriceHQ: 0, nqSaleVelocity: 0, hqSaleVelocity: 0, averagePriceNQ: 110, averagePriceHQ: 0 },
  201: { minPriceNQ: 50, minPriceHQ: 0, nqSaleVelocity: 0, hqSaleVelocity: 0, averagePriceNQ: 55, averagePriceHQ: 0 },
}
const craftableIds = new Set<number>()

describe('calculateProfit', () => {
  it('applies 5% market board tax to sell price', () => {
    const result = calculateProfit(basicRecipe, basicMarket, craftableIds)
    // sellPrice = 1000 * 0.95 = 950
    expect(result.sellPrice).toBe(950)
  })

  it('calculates craft cost from ingredient prices', () => {
    const result = calculateProfit(basicRecipe, basicMarket, craftableIds)
    // craftCost = 100*2 + 50*1 = 250
    expect(result.craftCost).toBe(250)
  })

  it('calculates profit correctly', () => {
    const result = calculateProfit(basicRecipe, basicMarket, craftableIds)
    // profit = 950 - 250 = 700
    expect(result.profit).toBe(700)
  })

  it('calculates profit margin percentage', () => {
    const result = calculateProfit(basicRecipe, basicMarket, craftableIds)
    // margin = (700 / 250) * 100 = 280
    expect(result.profitMarginPct).toBeCloseTo(280)
  })

  it('calculates score as profit * salesVelocity', () => {
    const result = calculateProfit(basicRecipe, basicMarket, craftableIds)
    // salesVelocity = 4 + 1 = 5; score = 700 * 5 = 3500
    expect(result.salesVelocity).toBe(5)
    expect(result.score).toBe(3500)
  })

  it('falls back to averagePriceNQ when minPriceNQ is 0', () => {
    const market: MarketData = {
      100: { minPriceNQ: 0, minPriceHQ: 0, nqSaleVelocity: 2, hqSaleVelocity: 0, averagePriceNQ: 800, averagePriceHQ: 0 },
      200: { minPriceNQ: 0, minPriceHQ: 0, nqSaleVelocity: 0, hqSaleVelocity: 0, averagePriceNQ: 100, averagePriceHQ: 0 },
      201: { minPriceNQ: 50, minPriceHQ: 0, nqSaleVelocity: 0, hqSaleVelocity: 0, averagePriceNQ: 55, averagePriceHQ: 0 },
    }
    const result = calculateProfit(basicRecipe, market, craftableIds)
    expect(result.craftCost).toBe(250) // 100*2 + 50*1
    expect(result.sellPrice).toBeCloseTo(760) // 800 * 0.95
  })

  it('detects craftable ingredients', () => {
    const craftable = new Set([200])
    const result = calculateProfit(basicRecipe, basicMarket, craftable)
    expect(result.hasCraftableIngredients).toBe(true)
  })

  it('hasCraftableIngredients is false when none are craftable', () => {
    const result = calculateProfit(basicRecipe, basicMarket, new Set())
    expect(result.hasCraftableIngredients).toBe(false)
  })
})

describe('filterAndRankRecipes', () => {
  const recipes: Recipe[] = [
    { id: 1, job: 8, result: 100, yields: 1, recipeLevel: 90, ingredients: [{ id: 200, amount: 2 }] },
    { id: 2, job: 9, result: 101, yields: 1, recipeLevel: 50, ingredients: [{ id: 201, amount: 1 }] },
  ]
  const market: MarketData = {
    100: { minPriceNQ: 1000, minPriceHQ: 0, nqSaleVelocity: 5, hqSaleVelocity: 0, averagePriceNQ: 0, averagePriceHQ: 0 },
    101: { minPriceNQ: 100, minPriceHQ: 0, nqSaleVelocity: 1, hqSaleVelocity: 0, averagePriceNQ: 0, averagePriceHQ: 0 },
    200: { minPriceNQ: 10, minPriceHQ: 0, nqSaleVelocity: 0, hqSaleVelocity: 0, averagePriceNQ: 0, averagePriceHQ: 0 },
    201: { minPriceNQ: 5, minPriceHQ: 0, nqSaleVelocity: 0, hqSaleVelocity: 0, averagePriceNQ: 0, averagePriceHQ: 0 },
  }
  const itemNames = { '100': { en: 'Iron Ingot' }, '101': { en: 'Silver Ring' } }

  it('sorts by score descending by default', () => {
    const results = filterAndRankRecipes(recipes, market, itemNames, { minProfit: 0, minSalesPerDay: 0 })
    expect(results[0].score).toBeGreaterThanOrEqual(results[1].score)
  })

  it('filters out results below minProfit', () => {
    const results = filterAndRankRecipes(recipes, market, itemNames, { minProfit: 999999, minSalesPerDay: 0 })
    expect(results).toHaveLength(0)
  })

  it('filters out results below minSalesPerDay', () => {
    const results = filterAndRankRecipes(recipes, market, itemNames, { minProfit: 0, minSalesPerDay: 4 })
    expect(results).toHaveLength(1)
    expect(results[0].itemId).toBe(100)
  })
})
