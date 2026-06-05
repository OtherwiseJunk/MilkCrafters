import { describe, it, expect } from 'vitest'
import type { Recipe, MarketData, CraftResult, CharacterData, JobLevels, World } from './types'

describe('types', () => {
  it('Recipe has required fields', () => {
    const r: Recipe = {
      id: 1,
      job: 8,
      result: 100,
      yields: 1,
      recipeLevel: 90,
      ingredients: [{ id: 200, amount: 3 }],
    }
    expect(r.job).toBe(8)
    expect(r.ingredients).toHaveLength(1)
  })

  it('JobLevels covers all 8 crafting jobs', () => {
    const jl: JobLevels = { CRP: 100, BSM: 100, ARM: 100, GSM: 100, LTW: 100, WVR: 100, ALC: 100, CUL: 100 }
    expect(Object.keys(jl)).toHaveLength(8)
  })

  it('CraftResult has score and hasCraftableIngredients', () => {
    const cr: CraftResult = {
      recipe: { id: 1, job: 8, result: 100, yields: 1, recipeLevel: 90, ingredients: [] },
      itemId: 100,
      itemName: 'Iron Sword',
      job: 8,
      craftCost: 500,
      sellPrice: 950,
      profit: 450,
      profitMarginPct: 90,
      salesVelocity: 5,
      score: 2250,
      hasCraftableIngredients: false,
    }
    expect(cr.score).toBe(2250)
  })

  it('CharacterData has optional avatarUrl', () => {
    const cd: CharacterData = {
      id: '12345678',
      name: 'Test Char',
      server: 'Adamantoise',
      jobLevels: { CRP: 100, BSM: 100, ARM: 100, GSM: 100, LTW: 100, WVR: 100, ALC: 100, CUL: 100 },
    }
    expect(cd.avatarUrl).toBeUndefined()
  })

  it('World has id and name', () => {
    const w: World = { id: 73, name: 'Adamantoise' }
    expect(w.name).toBe('Adamantoise')
  })

  it('MarketData maps itemId to MarketListing', () => {
    const md: MarketData = {
      100: { minPriceNQ: 500, minPriceHQ: 0, nqSaleVelocity: 3, hqSaleVelocity: 0, averagePriceNQ: 510, averagePriceHQ: 0 },
    }
    expect(md[100].minPriceNQ).toBe(500)
  })
})
