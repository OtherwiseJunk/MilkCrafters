import type { Recipe, MarketData, CraftResult, ItemNames } from '../types'

function getPrice(market: MarketData, itemId: number): number {
  const listing = market[itemId]
  if (!listing) return 0
  return listing.minPriceNQ > 0 ? listing.minPriceNQ : (listing.averagePriceNQ ?? 0)
}

export function calculateProfit(
  recipe: Recipe,
  marketData: MarketData,
  craftableResultIds: Set<number>,
): Omit<CraftResult, 'itemName'> {
  let craftCost = 0
  for (const { id, amount } of recipe.ingredients) {
    craftCost += getPrice(marketData, id) * amount
  }

  const rawSellPrice = getPrice(marketData, recipe.result)
  const sellPrice = Math.floor(rawSellPrice * 0.95)
  const profit = sellPrice - craftCost
  const profitMarginPct = craftCost > 0 ? (profit / craftCost) * 100 : 0
  const listing = marketData[recipe.result]
  const salesVelocity = ((listing?.nqSaleVelocity ?? 0) + (listing?.hqSaleVelocity ?? 0))
  const score = profit * salesVelocity
  const hasCraftableIngredients = recipe.ingredients.some(({ id }) => craftableResultIds.has(id))

  return {
    recipe,
    itemId: recipe.result,
    job: recipe.job,
    craftCost,
    sellPrice,
    profit,
    profitMarginPct,
    salesVelocity,
    score,
    hasCraftableIngredients,
  }
}

interface FilterOptions {
  minProfit: number
  minSalesPerDay: number
}

export function filterAndRankRecipes(
  recipes: Recipe[],
  marketData: MarketData,
  itemNames: ItemNames,
  filters: FilterOptions,
): CraftResult[] {
  const craftableResultIds = new Set(recipes.map(r => r.result))

  return recipes
    .map(recipe => {
      const partial = calculateProfit(recipe, marketData, craftableResultIds)
      const itemName = itemNames[String(recipe.result)]?.en ?? `Item #${recipe.result}`
      return { ...partial, itemName }
    })
    .filter(r => r.profit >= filters.minProfit && r.salesVelocity >= filters.minSalesPerDay)
    .sort((a, b) => b.score - a.score)
}
