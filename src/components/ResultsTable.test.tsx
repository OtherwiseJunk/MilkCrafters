import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ResultsTable from './ResultsTable'
import type { CraftResult, Recipe } from '../types'

function makeResult(overrides: Partial<CraftResult> = {}): CraftResult {
  const base: Recipe = { id: 1, job: 8, result: 100, yields: 1, recipeLevel: 90, ingredients: [] }
  return {
    recipe: base, itemId: 100, itemName: 'Iron Ingot', job: 8,
    craftCost: 200, sellPrice: 950, profit: 750, profitMarginPct: 375,
    salesVelocity: 5, score: 3750, hasCraftableIngredients: false,
    ...overrides,
  }
}

describe('ResultsTable', () => {
  it('renders column headers', () => {
    render(<ResultsTable results={[]} />)
    expect(screen.getByText('Item Name')).toBeInTheDocument()
    expect(screen.getByText('Profit')).toBeInTheDocument()
    expect(screen.getByText('Score')).toBeInTheDocument()
  })

  it('renders a row per result', () => {
    render(<ResultsTable results={[makeResult(), makeResult({ itemId: 101, itemName: 'Silver Ring', recipe: { id: 2, job: 9, result: 101, yields: 1, recipeLevel: 50, ingredients: [] } })]} />)
    expect(screen.getByText('Iron Ingot')).toBeInTheDocument()
    expect(screen.getByText('Silver Ring')).toBeInTheDocument()
  })

  it('shows job abbreviation from job number', () => {
    render(<ResultsTable results={[makeResult()]} />)
    expect(screen.getByText('CRP')).toBeInTheDocument()
  })

  it('shows warning icon for prechraft rows', () => {
    render(<ResultsTable results={[makeResult({ hasCraftableIngredients: true })]} />)
    expect(screen.getByText('⚠️')).toBeInTheDocument()
  })

  it('sorts by score descending by default', () => {
    const results = [
      makeResult({ itemName: 'Low Score', score: 100 }),
      makeResult({ itemName: 'High Score', score: 9999 }),
    ]
    render(<ResultsTable results={results} />)
    const rows = screen.getAllByRole('row').slice(1) // skip header
    expect(within(rows[0]).getByText('High Score')).toBeInTheDocument()
  })

  it('toggles sort direction when same column header clicked twice', async () => {
    const results = [
      makeResult({ itemName: 'Low Score', score: 100 }),
      makeResult({ itemName: 'High Score', score: 9999 }),
    ]
    render(<ResultsTable results={results} />)
    await userEvent.click(screen.getByText('Score'))
    await userEvent.click(screen.getByText('Score'))
    const rows = screen.getAllByRole('row').slice(1)
    expect(within(rows[0]).getByText('Low Score')).toBeInTheDocument()
  })

  it('shows empty state message when no results', () => {
    render(<ResultsTable results={[]} />)
    expect(screen.getByText(/no results/i)).toBeInTheDocument()
  })

  it('opens universalis link on row click', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    render(<ResultsTable results={[makeResult()]} />)
    await userEvent.click(screen.getByText('Iron Ingot'))
    expect(openSpy).toHaveBeenCalledWith('https://universalis.app/market/100', '_blank', 'noopener,noreferrer')
    openSpy.mockRestore()
  })
})
