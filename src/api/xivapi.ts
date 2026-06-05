import type { CharacterData, JobLevels, JobAbbreviation } from '../types'
import { JOB_ABBREVIATIONS } from '../types'

const BASE = 'https://xivapi.com'
const CACHE_TTL_MS = 24 * 60 * 60 * 1000

interface SearchResult {
  id: string
  name: string
  server: string
  avatarUrl: string
}

interface CacheEntry {
  character: CharacterData
  cachedAt: number
}

function cacheKey(name: string, server: string) {
  return `xivchar_${name.toLowerCase()}_${server.toLowerCase()}`
}

export async function searchCharacter(name: string, server: string): Promise<SearchResult | null> {
  const url = `${BASE}/character/search?name=${encodeURIComponent(name)}&server=${encodeURIComponent(server)}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`XIVAPI search failed: ${res.status}`)
  const data = await res.json()
  if (!data.Results || data.Results.length === 0) return null

  const first = data.Results[0]
  return {
    id: String(first.ID),
    name: first.Name,
    server: first.Server,
    avatarUrl: first.Avatar ?? '',
  }
}

export async function fetchCharacterJobs(lodestoneId: string): Promise<JobLevels> {
  const url = `${BASE}/character/${lodestoneId}?columns=Character.ClassJobs`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`XIVAPI character fetch failed: ${res.status}`)
  const data = await res.json()

  const levels: Partial<JobLevels> = {}
  const validJobs = new Set<string>(JOB_ABBREVIATIONS)

  for (const entry of data.Character.ClassJobs) {
    const abbr = entry.UnlockedState?.Name as string
    if (validJobs.has(abbr)) {
      levels[abbr as JobAbbreviation] = entry.Level ?? 0
    }
  }

  for (const abbr of JOB_ABBREVIATIONS) {
    if (!(abbr in levels)) levels[abbr] = 0
  }

  return levels as JobLevels
}

export async function loadCharacter(name: string, server: string): Promise<CharacterData> {
  const key = cacheKey(name, server)
  const cached = localStorage.getItem(key)
  if (cached) {
    const entry: CacheEntry = JSON.parse(cached)
    if (Date.now() - entry.cachedAt < CACHE_TTL_MS) return entry.character
  }

  const searchResult = await searchCharacter(name, server)
  if (!searchResult) throw new Error('Character not found')

  const jobLevels = await fetchCharacterJobs(searchResult.id)
  const character: CharacterData = {
    id: searchResult.id,
    name: searchResult.name,
    server: searchResult.server,
    avatarUrl: searchResult.avatarUrl,
    jobLevels,
  }

  const entry: CacheEntry = { character, cachedAt: Date.now() }
  try { localStorage.setItem(key, JSON.stringify(entry)) } catch { /* quota */ }

  return character
}
