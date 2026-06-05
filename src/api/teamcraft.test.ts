import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { fetchTeamcraftData, getCraftableRecipes } from './teamcraft'
import type { Recipe } from '../types'

const RAW_RECIPES = {
  '100': [{ id: 1, job: 8, result: 100, yields: 1, lvl: 90, ingredients: [{ id: 200, amount: 3 }] }],
  '101': [{ id: 2, job: 9, result: 101, yields: 1, lvl: 50, masterbook: 1, ingredients: [{ id: 201, amount: 1 }] }],
}
const RAW_ITEMS = {
  '100': { en: 'Iron Ingot', de: 'Eisenbarren', fr: 'Lingot de fer', ja: '鉄インゴット' },
  '101': { en: 'Silver Ring', de: '', fr: '', ja: '' },
  '200': { en: 'Iron Ore', de: '', fr: '', ja: '' },
  '201': { en: 'Silver Ore', de: '', fr: '', ja: '' },
}

describe('teamcraft', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.stubGlobal('fetch', vi.fn())
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('fetches and parses recipes from Teamcraft', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(RAW_RECIPES) } as Response)
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(RAW_ITEMS) } as Response)

    const { recipes, itemNames } = await fetchTeamcraftData()

    expect(recipes).toHaveLength(2)
    const ironIngot = recipes.find(r => r.result === 100)
    expect(ironIngot).toBeDefined()
    expect(ironIngot!.job).toBe(8)
    expect(ironIngot!.recipeLevel).toBe(90)
    expect(ironIngot!.ingredients).toEqual([{ id: 200, amount: 3 }])
    expect(ironIngot!.masterbook).toBeUndefined()
    expect(itemNames['100'].en).toBe('Iron Ingot')
  })

  it('caches data in localStorage and skips fetch on second call', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(RAW_RECIPES) } as Response)
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(RAW_ITEMS) } as Response)

    await fetchTeamcraftData()
    await fetchTeamcraftData()

    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('refetches when cache is older than 24 hours', async () => {
    const staleData = {
      recipes: [],
      itemNames: {},
      cachedAt: Date.now() - 25 * 60 * 60 * 1000,
    }
    localStorage.setItem('tc_data_v1', JSON.stringify(staleData))

    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(RAW_RECIPES) } as Response)
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(RAW_ITEMS) } as Response)

    await fetchTeamcraftData()
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('getCraftableRecipes filters by active jobs and excludes master recipes', () => {
    const recipes: Recipe[] = [
      { id: 1, job: 8, result: 100, yields: 1, recipeLevel: 90, ingredients: [] },
      { id: 2, job: 9, result: 101, yields: 1, recipeLevel: 50, masterbook: 1, ingredients: [] },
      { id: 3, job: 10, result: 102, yields: 1, recipeLevel: 30, ingredients: [] },
    ]
    const activeJobs = new Set([8, 9])
    const result = getCraftableRecipes(recipes, activeJobs, true)
    expect(result).toHaveLength(1)
    expect(result[0].result).toBe(100)
  })

  it('getCraftableRecipes includes master recipes when toggle off', () => {
    const recipes: Recipe[] = [
      { id: 1, job: 8, result: 100, yields: 1, recipeLevel: 90, ingredients: [] },
      { id: 2, job: 8, result: 101, yields: 1, recipeLevel: 50, masterbook: 1, ingredients: [] },
    ]
    const result = getCraftableRecipes(recipes, new Set([8]), false)
    expect(result).toHaveLength(2)
  })
})
