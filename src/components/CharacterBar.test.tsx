import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CharacterBar from './CharacterBar'
import type { CharacterData } from '../types'

vi.mock('../api/xivapi', () => ({
  loadCharacter: vi.fn(),
}))
import { loadCharacter } from '../api/xivapi'

const mockChar: CharacterData = {
  id: '123', name: 'Test User', server: 'Adamantoise', avatarUrl: 'https://example.com/img.jpg',
  jobLevels: { CRP: 100, BSM: 90, ARM: 0, GSM: 50, LTW: 100, WVR: 100, ALC: 100, CUL: 100 },
}

describe('CharacterBar', () => {
  beforeEach(() => vi.clearAllMocks())

  it('renders lookup form by default', () => {
    render(<CharacterBar onCharacterLoaded={() => {}} onActiveJobsChange={() => {}} />)
    expect(screen.getByPlaceholderText(/character name/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /load character/i })).toBeInTheDocument()
  })

  it('calls loadCharacter on form submit and shows loaded state', async () => {
    vi.mocked(loadCharacter).mockResolvedValue(mockChar)
    const onLoaded = vi.fn()
    render(<CharacterBar onCharacterLoaded={onLoaded} onActiveJobsChange={() => {}} />)

    await userEvent.type(screen.getByPlaceholderText(/character name/i), 'Test User')
    await userEvent.type(screen.getByPlaceholderText(/server/i), 'Adamantoise')
    await userEvent.click(screen.getByRole('button', { name: /load character/i }))

    await waitFor(() => expect(screen.getByText('Test User')).toBeInTheDocument())
    expect(onLoaded).toHaveBeenCalledWith(mockChar)
  })

  it('shows fallback warning and manual inputs when XIVAPI fails', async () => {
    vi.mocked(loadCharacter).mockRejectedValue(new Error('Network error'))
    render(<CharacterBar onCharacterLoaded={() => {}} onActiveJobsChange={() => {}} />)

    await userEvent.type(screen.getByPlaceholderText(/character name/i), 'Test User')
    await userEvent.type(screen.getByPlaceholderText(/server/i), 'Adamantoise')
    await userEvent.click(screen.getByRole('button', { name: /load character/i }))

    await waitFor(() => expect(screen.getByText(/enter job levels manually/i)).toBeInTheDocument())
    expect(screen.getByLabelText(/CRP/i)).toBeInTheDocument()
  })

  it('shows job level pills when character loaded', async () => {
    vi.mocked(loadCharacter).mockResolvedValue(mockChar)
    render(<CharacterBar onCharacterLoaded={() => {}} onActiveJobsChange={() => {}} />)
    await userEvent.type(screen.getByPlaceholderText(/character name/i), 'Test User')
    await userEvent.type(screen.getByPlaceholderText(/server/i), 'Adamantoise')
    await userEvent.click(screen.getByRole('button', { name: /load character/i }))
    await waitFor(() => expect(screen.getByText('CRP')).toBeInTheDocument())
    expect(screen.getAllByText('100').length).toBeGreaterThan(0)
  })

  it('clicking "Change character" returns to lookup form', async () => {
    vi.mocked(loadCharacter).mockResolvedValue(mockChar)
    render(<CharacterBar onCharacterLoaded={() => {}} onActiveJobsChange={() => {}} />)
    await userEvent.type(screen.getByPlaceholderText(/character name/i), 'Test User')
    await userEvent.type(screen.getByPlaceholderText(/server/i), 'Adamantoise')
    await userEvent.click(screen.getByRole('button', { name: /load character/i }))
    await waitFor(() => expect(screen.getByText('Test User')).toBeInTheDocument())
    await userEvent.click(screen.getByRole('button', { name: /change character/i }))
    expect(screen.getByPlaceholderText(/character name/i)).toBeInTheDocument()
  })
})
