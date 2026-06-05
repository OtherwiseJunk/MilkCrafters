import type { Recipe, ItemNames } from '../types'

const RECIPES_URL =
  'https://raw.githubusercontent.com/ffxiv-teamcraft/ffxiv-teamcraft/master/libs/data/src/lib/data/recipes-per-item.json'
const ITEMS_URL =
  'https://raw.githubusercontent.com/ffxiv-teamcraft/ffxiv-teamcraft/master/libs/data/src/lib/data/items.json'
const CACHE_KEY = 'tc_data_v1'
const TTL_MS = 24 * 60 * 60 * 1000

interface RawRecipe {
  id: number
  job: number
  result: number
  yields: number
  lvl: number
  ingredients: { id: number; amount: number }[]
  masterbook?: number | string
}

interface CacheEntry {
  recipes: Recipe[]
  itemNames: ItemNames
  cachedAt: number
}

function parseRecipes(raw: Record<string, RawRecipe[]>): Recipe[] {
  return Object.values(raw).flat().map(r => ({
    id: r.id,
    job: r.job,
    result: r.result,
    yields: r.yields,
    recipeLevel: r.lvl,
    ingredients: r.ingredients,
    ...(r.masterbook !== undefined ? { masterbook: r.masterbook } : {}),
  }))
}

export async function fetchTeamcraftData(): Promise<{ recipes: Recipe[]; itemNames: ItemNames }> {
  const cached = localStorage.getItem(CACHE_KEY)
  if (cached) {
    const entry: CacheEntry = JSON.parse(cached)
    if (Date.now() - entry.cachedAt < TTL_MS) {
      return { recipes: entry.recipes, itemNames: entry.itemNames }
    }
  }

  const [recipesRes, itemsRes] = await Promise.all([fetch(RECIPES_URL), fetch(ITEMS_URL)])
  if (!recipesRes.ok || !itemsRes.ok) throw new Error('Failed to fetch Teamcraft data')

  const [rawRecipes, rawItems] = await Promise.all([recipesRes.json(), itemsRes.json()])
  const recipes = parseRecipes(rawRecipes as Record<string, RawRecipe[]>)
  const itemNames = rawItems as ItemNames

  const entry: CacheEntry = { recipes, itemNames, cachedAt: Date.now() }
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(entry)) } catch { /* quota exceeded — skip */ }

  return { recipes, itemNames }
}

export function getCraftableRecipes(
  recipes: Recipe[],
  activeJobs: Set<number>,
  excludeMasterRecipes: boolean,
): Recipe[] {
  return recipes.filter(r => {
    if (!activeJobs.has(r.job)) return false
    if (excludeMasterRecipes && r.masterbook !== undefined) return false
    return true
  })
}
