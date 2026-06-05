import { useState, useEffect, useCallback } from 'react'
import CharacterBar from './CharacterBar'
import FiltersBar from './FiltersBar'
import ResultsTable from './ResultsTable'
import type { CharacterData, World, MarketData, Recipe, ItemNames, CraftResult } from '../types'
import { JOB_TO_TEAMCRAFT } from '../types'
import { fetchTeamcraftData, getCraftableRecipes } from '../api/teamcraft'
import { fetchWorlds, fetchMarketData } from '../api/universalis'
import { filterAndRankRecipes } from '../logic/profitCalc'

export default function App() {
  const [worlds, setWorlds] = useState<World[]>([])
  const [selectedWorld, setSelectedWorld] = useState('')
  const [character, setCharacter] = useState<CharacterData | null>(null)
  const [activeJobs, setActiveJobs] = useState<Set<number>>(new Set(Object.values(JOB_TO_TEAMCRAFT)))
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [itemNames, setItemNames] = useState<ItemNames>({})
  const [marketData, setMarketData] = useState<MarketData>({})
  const [results, setResults] = useState<CraftResult[]>([])
  const [minSalesPerDay, setMinSalesPerDay] = useState(3)
  const [minProfit, setMinProfit] = useState(0)
  const [excludeMasterRecipes, setExcludeMasterRecipes] = useState(true)
  const [loadingProgress, setLoadingProgress] = useState<{ done: number; total: number } | null>(null)
  const [initError, setInitError] = useState<string | null>(null)

  useEffect(() => {
    async function init() {
      try {
        const [worldList, tcData] = await Promise.all([fetchWorlds(), fetchTeamcraftData()])
        const sorted = [...worldList].sort((a, b) => a.name.localeCompare(b.name))
        setWorlds(sorted)
        if (sorted.length > 0) setSelectedWorld(sorted[0].name)
        setRecipes(tcData.recipes)
        setItemNames(tcData.itemNames)
      } catch (e) {
        setInitError(String(e))
      }
    }
    init()
  }, [])

  const runMarketFetch = useCallback(async (world: string, recipeList: Recipe[], jobs: Set<number>) => {
    if (!world || recipeList.length === 0) return
    const filtered = getCraftableRecipes(recipeList, jobs, excludeMasterRecipes)
    const allItemIds = new Set<number>()
    for (const r of filtered) {
      allItemIds.add(r.result)
      for (const ing of r.ingredients) allItemIds.add(ing.id)
    }
    setLoadingProgress({ done: 0, total: 1 })
    try {
      const data = await fetchMarketData(world, [...allItemIds], (done, total) => {
        setLoadingProgress({ done, total })
      })
      setMarketData(data)
      setLoadingProgress(null)
    } catch {
      setLoadingProgress(null)
    }
  }, [excludeMasterRecipes])

  useEffect(() => {
    if (recipes.length > 0 && selectedWorld) {
      runMarketFetch(selectedWorld, recipes, activeJobs)
    }
  }, [selectedWorld, recipes, activeJobs, runMarketFetch])

  useEffect(() => {
    if (recipes.length === 0 || Object.keys(marketData).length === 0) return
    const filtered = getCraftableRecipes(recipes, activeJobs, excludeMasterRecipes)
    const ranked = filterAndRankRecipes(filtered, marketData, itemNames, { minProfit, minSalesPerDay })
    setResults(ranked)
  }, [recipes, marketData, itemNames, activeJobs, excludeMasterRecipes, minProfit, minSalesPerDay])

  function handleRefresh() {
    const key = `univ_${selectedWorld}`
    sessionStorage.removeItem(key)
    runMarketFetch(selectedWorld, recipes, activeJobs)
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 space-y-4">
      <h1 className="text-2xl font-bold text-blue-400">FFXIV Craftsim</h1>

      {initError && (
        <div className="bg-red-800 text-red-100 px-4 py-2 rounded">
          Failed to load initial data: {initError}
        </div>
      )}

      <CharacterBar
        onCharacterLoaded={char => {
          setCharacter(char)
          if (char.server && worlds.some(w => w.name === char.server)) {
            setSelectedWorld(char.server)
          }
        }}
        onActiveJobsChange={setActiveJobs}
      />

      <FiltersBar
        worlds={worlds}
        selectedWorld={selectedWorld}
        onWorldChange={setSelectedWorld}
        minSalesPerDay={minSalesPerDay}
        onMinSalesChange={setMinSalesPerDay}
        minProfit={minProfit}
        onMinProfitChange={setMinProfit}
        excludeMasterRecipes={excludeMasterRecipes}
        onExcludeMasterChange={setExcludeMasterRecipes}
        onRefresh={handleRefresh}
      />

      {loadingProgress && (
        <div className="bg-gray-700 rounded-lg p-3">
          <div className="text-sm text-gray-300 mb-1">
            Fetching prices… {loadingProgress.done}/{loadingProgress.total} batches
          </div>
          <div className="bg-gray-600 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${loadingProgress.total > 0 ? (loadingProgress.done / loadingProgress.total) * 100 : 0}%` }}
            />
          </div>
        </div>
      )}

      <div className="bg-gray-800 rounded-lg overflow-hidden">
        <div className="p-3 border-b border-gray-700 text-sm text-gray-400">
          {results.length} craftable items
          {character ? ` for ${character.name}` : ''} on {selectedWorld}
        </div>
        <ResultsTable results={results} />
      </div>
    </div>
  )
}
