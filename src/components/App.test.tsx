import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import App from './App'

vi.mock('../api/teamcraft', () => ({
  fetchTeamcraftData: vi.fn().mockResolvedValue({
    recipes: [{ id: 1, job: 8, result: 100, yields: 1, recipeLevel: 90, ingredients: [{ id: 200, amount: 1 }] }],
    itemNames: { '100': { en: 'Iron Ingot' }, '200': { en: 'Iron Ore' } },
  }),
  getCraftableRecipes: vi.fn((recipes: unknown[]) => recipes),
}))

vi.mock('../api/universalis', () => ({
  fetchWorlds: vi.fn().mockResolvedValue([{ id: 73, name: 'Adamantoise' }]),
  fetchMarketData: vi.fn().mockResolvedValue({
    100: { minPriceNQ: 1000, minPriceHQ: 0, nqSaleVelocity: 5, hqSaleVelocity: 1, averagePriceNQ: 1050, averagePriceHQ: 0 },
    200: { minPriceNQ: 100, minPriceHQ: 0, nqSaleVelocity: 0, hqSaleVelocity: 0, averagePriceNQ: 110, averagePriceHQ: 0 },
  }),
}))

vi.mock('../api/xivapi', () => ({
  loadCharacter: vi.fn(),
}))

describe('App', () => {
  beforeEach(() => vi.clearAllMocks())

  it('renders CharacterBar and FiltersBar on load', async () => {
    render(<App />)
    await waitFor(() => expect(screen.getByPlaceholderText(/character name/i)).toBeInTheDocument())
    expect(screen.getByRole('button', { name: /refresh/i })).toBeInTheDocument()
  })

  it('populates world selector from Universalis', async () => {
    render(<App />)
    await waitFor(() => expect(screen.getByRole('option', { name: 'Adamantoise' })).toBeInTheDocument())
  })

  it('shows ResultsTable after market data loads', async () => {
    render(<App />)
    await waitFor(() => expect(screen.getByText('Item Name')).toBeInTheDocument())
  })
})
