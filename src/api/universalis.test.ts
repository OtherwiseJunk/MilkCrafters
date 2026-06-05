import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { fetchWorlds, fetchMarketData } from './universalis'

const MOCK_WORLDS = [
  { id: 73, name: 'Adamantoise' },
  { id: 79, name: 'Cactuar' },
]

const MOCK_PRICES_BATCH1 = {
  items: {
    100: { minPriceNQ: 500, minPriceHQ: 800, nqSaleVelocity: 3.5, hqSaleVelocity: 1.2, averagePriceNQ: 550, averagePriceHQ: 820 },
    101: { minPriceNQ: 200, minPriceHQ: 0, nqSaleVelocity: 10, hqSaleVelocity: 0, averagePriceNQ: 210, averagePriceHQ: 0 },
  },
}

describe('universalis', () => {
  beforeEach(() => {
    sessionStorage.clear()
    vi.stubGlobal('fetch', vi.fn())
  })
  afterEach(() => vi.unstubAllGlobals())

  it('fetches world list', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(MOCK_WORLDS) } as Response)
    const worlds = await fetchWorlds()
    expect(worlds).toHaveLength(2)
    expect(worlds[0].name).toBe('Adamantoise')
  })

  it('fetches market data for item ids in batches of 100', async () => {
    vi.mocked(fetch).mockResolvedValue({ ok: true, json: () => Promise.resolve(MOCK_PRICES_BATCH1) } as Response)
    const ids = Array.from({ length: 150 }, (_, i) => i + 1)
    await fetchMarketData('Adamantoise', ids, () => {})
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('returns merged MarketData from all batches', async () => {
    vi.mocked(fetch).mockResolvedValue({ ok: true, json: () => Promise.resolve(MOCK_PRICES_BATCH1) } as Response)
    const data = await fetchMarketData('Adamantoise', [100, 101], () => {})
    expect(data[100].minPriceNQ).toBe(500)
    expect(data[101].nqSaleVelocity).toBe(10)
  })

  it('returns cached data within 10 minutes', async () => {
    vi.mocked(fetch).mockResolvedValue({ ok: true, json: () => Promise.resolve(MOCK_PRICES_BATCH1) } as Response)
    await fetchMarketData('Adamantoise', [100], () => {})
    await fetchMarketData('Adamantoise', [100], () => {})
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('calls onProgress with batch counts', async () => {
    vi.mocked(fetch).mockResolvedValue({ ok: true, json: () => Promise.resolve(MOCK_PRICES_BATCH1) } as Response)
    const progress: Array<{ done: number; total: number }> = []
    await fetchMarketData('Adamantoise', Array.from({ length: 150 }, (_, i) => i + 1), (done, total) => {
      progress.push({ done, total })
    })
    expect(progress[progress.length - 1]).toEqual({ done: 2, total: 2 })
  })
})
