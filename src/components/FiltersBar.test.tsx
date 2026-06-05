import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FiltersBar from './FiltersBar'
import type { World } from '../types'

const worlds: World[] = [
  { id: 73, name: 'Adamantoise' },
  { id: 79, name: 'Cactuar' },
]

const defaultProps = {
  worlds,
  selectedWorld: 'Adamantoise',
  onWorldChange: vi.fn(),
  minSalesPerDay: 3,
  onMinSalesChange: vi.fn(),
  minProfit: 0,
  onMinProfitChange: vi.fn(),
  excludeMasterRecipes: true,
  onExcludeMasterChange: vi.fn(),
  onRefresh: vi.fn(),
}

describe('FiltersBar', () => {
  it('renders world selector with worlds', () => {
    render(<FiltersBar {...defaultProps} />)
    expect(screen.getByDisplayValue('Adamantoise')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Cactuar' })).toBeInTheDocument()
  })

  it('calls onWorldChange when world selected', async () => {
    render(<FiltersBar {...defaultProps} />)
    await userEvent.selectOptions(screen.getByRole('combobox'), 'Cactuar')
    expect(defaultProps.onWorldChange).toHaveBeenCalledWith('Cactuar')
  })

  it('renders min sales and min profit inputs', () => {
    render(<FiltersBar {...defaultProps} />)
    expect(screen.getByLabelText(/min sales/i)).toHaveValue(3)
    expect(screen.getByLabelText(/min profit/i)).toHaveValue(0)
  })

  it('calls onMinSalesChange when min sales changed', async () => {
    render(<FiltersBar {...defaultProps} />)
    const input = screen.getByLabelText(/min sales/i)
    await userEvent.clear(input)
    await userEvent.type(input, '5')
    expect(defaultProps.onMinSalesChange).toHaveBeenCalled()
  })

  it('shows exclude master recipes toggle checked by default', () => {
    render(<FiltersBar {...defaultProps} />)
    expect(screen.getByRole('checkbox', { name: /exclude master/i })).toBeChecked()
  })

  it('calls onRefresh when refresh button clicked', async () => {
    render(<FiltersBar {...defaultProps} />)
    await userEvent.click(screen.getByRole('button', { name: /refresh/i }))
    expect(defaultProps.onRefresh).toHaveBeenCalled()
  })
})
