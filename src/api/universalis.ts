import type { World, MarketData, MarketListing } from '../types'

const BASE = 'https://universalis.app/api/v2'
const BATCH_SIZE = 100
const SESSION_TTL_MS = 10 * 60 * 1000

interface CacheEntry {
  data: MarketData
  cachedAt: number
}

export async function fetchWorlds(): Promise<World[]> {
  const res = await fetch(`${BASE}/worlds`)
  if (!res.ok) throw new Error('Failed to fetch worlds')
  return res.json()
}

export async function fetchMarketData(
  world: string,
  itemIds: number[],
  onProgress: (done: number, total: number) => void,
): Promise<MarketData> {
  const cacheKey = `univ_${world}`
  const cached = sessionStorage.getItem(cacheKey)
  if (cached) {
    const entry: CacheEntry = JSON.parse(cached)
    if (Date.now() - entry.cachedAt < SESSION_TTL_MS) {
      onProgress(1, 1)
      return entry.data
    }
  }

  const unique = [...new Set(itemIds)]
  const batches: number[][] = []
  for (let i = 0; i < unique.length; i += BATCH_SIZE) {
    batches.push(unique.slice(i, i + BATCH_SIZE))
  }

  const results = await Promise.all(
    batches.map(async (batch, idx) => {
      const ids = batch.join(',')
      const res = await fetch(`${BASE}/${encodeURIComponent(world)}/${ids}`)
      if (!res.ok) throw new Error(`Universalis batch ${idx} failed`)
      const json = await res.json()
      onProgress(idx + 1, batches.length)
      return json.items as Record<string, MarketListing>
    }),
  )

  const merged: MarketData = {}
  for (const batch of results) {
    for (const [id, listing] of Object.entries(batch)) {
      merged[Number(id)] = listing
    }
  }

  const entry: CacheEntry = { data: merged, cachedAt: Date.now() }
  try { sessionStorage.setItem(cacheKey, JSON.stringify(entry)) } catch { /* quota */ }

  return merged
}
