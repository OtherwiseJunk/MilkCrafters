export const JOB_ABBREVIATIONS = ['CRP', 'BSM', 'ARM', 'GSM', 'LTW', 'WVR', 'ALC', 'CUL'] as const
export type JobAbbreviation = typeof JOB_ABBREVIATIONS[number]

export const JOB_TO_TEAMCRAFT: Record<JobAbbreviation, number> = {
  CRP: 8, BSM: 9, ARM: 10, GSM: 11, LTW: 12, WVR: 13, ALC: 14, CUL: 15,
}

export const TEAMCRAFT_TO_JOB: Record<number, JobAbbreviation> = {
  8: 'CRP', 9: 'BSM', 10: 'ARM', 11: 'GSM', 12: 'LTW', 13: 'WVR', 14: 'ALC', 15: 'CUL',
}

export interface Recipe {
  id: number
  job: number
  result: number
  yields: number
  recipeLevel: number
  ingredients: { id: number; amount: number }[]
  masterbook?: number | string
}

export type JobLevels = Record<JobAbbreviation, number>

export interface CharacterData {
  id: string
  name: string
  server: string
  avatarUrl?: string
  jobLevels: JobLevels
}

export interface MarketListing {
  minPriceNQ: number
  minPriceHQ: number
  nqSaleVelocity: number
  hqSaleVelocity: number
  averagePriceNQ: number
  averagePriceHQ: number
}

export type MarketData = Record<number, MarketListing>

export interface CraftResult {
  recipe: Recipe
  itemId: number
  itemName: string
  job: number
  craftCost: number
  sellPrice: number
  profit: number
  profitMarginPct: number
  salesVelocity: number
  score: number
  hasCraftableIngredients: boolean
}

export interface World {
  id: number
  name: string
}

export type ItemNames = Record<string, { en: string }>
