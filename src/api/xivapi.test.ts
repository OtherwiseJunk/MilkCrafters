import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { searchCharacter, fetchCharacterJobs, loadCharacter } from './xivapi'

const MOCK_SEARCH_RESULT = {
  Results: [{ ID: 12345678, Name: 'Tester Testone', Server: 'Adamantoise', Avatar: 'https://example.com/avatar.jpg' }],
}

const MOCK_CLASSJOBS = {
  Character: {
    ClassJobs: [
      { UnlockedState: { Name: 'CRP' }, Level: 100 },
      { UnlockedState: { Name: 'BSM' }, Level: 90 },
      { UnlockedState: { Name: 'ARM' }, Level: 0 },
      { UnlockedState: { Name: 'GSM' }, Level: 50 },
      { UnlockedState: { Name: 'LTW' }, Level: 100 },
      { UnlockedState: { Name: 'WVR' }, Level: 100 },
      { UnlockedState: { Name: 'ALC' }, Level: 100 },
      { UnlockedState: { Name: 'CUL' }, Level: 100 },
      { UnlockedState: { Name: 'GLA' }, Level: 80 },
    ],
  },
}

describe('xivapi', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.stubGlobal('fetch', vi.fn())
  })
  afterEach(() => vi.unstubAllGlobals())

  it('searches character and returns lodestone ID and avatar', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(MOCK_SEARCH_RESULT) } as Response)
    const result = await searchCharacter('Tester Testone', 'Adamantoise')
    expect(result).not.toBeNull()
    expect(result!.id).toBe('12345678')
    expect(result!.avatarUrl).toBe('https://example.com/avatar.jpg')
  })

  it('returns null when no results', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ Results: [] }) } as Response)
    const result = await searchCharacter('Nobody', 'Adamantoise')
    expect(result).toBeNull()
  })

  it('throws on network error during search', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error('Network error'))
    await expect(searchCharacter('Test', 'Adamantoise')).rejects.toThrow()
  })

  it('fetches and maps only crafting job levels', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(MOCK_CLASSJOBS) } as Response)
    const jobLevels = await fetchCharacterJobs('12345678')
    expect(jobLevels.CRP).toBe(100)
    expect(jobLevels.BSM).toBe(90)
    expect(jobLevels.ARM).toBe(0)
    expect(Object.keys(jobLevels)).toHaveLength(8)
    expect('GLA' in jobLevels).toBe(false)
  })

  it('caches character data in localStorage after full load', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(MOCK_SEARCH_RESULT) } as Response)
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(MOCK_CLASSJOBS) } as Response)

    await loadCharacter('Tester Testone', 'Adamantoise')
    const cached = localStorage.getItem('xivchar_tester testone_adamantoise')
    expect(cached).not.toBeNull()
    expect(JSON.parse(cached!).character.name).toBe('Tester Testone')
  })
})
