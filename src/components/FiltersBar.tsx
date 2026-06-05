import type { World } from '../types'

interface Props {
  worlds: World[]
  selectedWorld: string
  onWorldChange: (world: string) => void
  minSalesPerDay: number
  onMinSalesChange: (v: number) => void
  minProfit: number
  onMinProfitChange: (v: number) => void
  excludeMasterRecipes: boolean
  onExcludeMasterChange: (v: boolean) => void
  onRefresh: () => void
}

export default function FiltersBar({
  worlds, selectedWorld, onWorldChange,
  minSalesPerDay, onMinSalesChange,
  minProfit, onMinProfitChange,
  excludeMasterRecipes, onExcludeMasterChange,
  onRefresh,
}: Props) {
  return (
    <div className="bg-gray-800 text-white p-4 rounded-lg flex flex-wrap gap-4 items-end">
      <div>
        <label className="block text-sm text-gray-400 mb-1">World</label>
        <select
          className="bg-gray-700 text-white px-3 py-2 rounded"
          value={selectedWorld}
          onChange={e => onWorldChange(e.target.value)}
        >
          {worlds.map(w => <option key={w.id} value={w.name}>{w.name}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="min-sales" className="block text-sm text-gray-400 mb-1">Min Sales/Day</label>
        <input
          id="min-sales"
          type="number"
          min={0}
          className="bg-gray-700 text-white px-3 py-2 rounded w-24"
          value={minSalesPerDay}
          onChange={e => onMinSalesChange(Number(e.target.value))}
          aria-label="Min Sales/Day"
        />
      </div>

      <div>
        <label htmlFor="min-profit" className="block text-sm text-gray-400 mb-1">Min Profit (gil)</label>
        <input
          id="min-profit"
          type="number"
          min={0}
          className="bg-gray-700 text-white px-3 py-2 rounded w-32"
          value={minProfit}
          onChange={e => onMinProfitChange(Number(e.target.value))}
          aria-label="Min Profit"
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          id="exclude-master"
          type="checkbox"
          checked={excludeMasterRecipes}
          onChange={e => onExcludeMasterChange(e.target.checked)}
          aria-label="Exclude master recipes"
        />
        <label htmlFor="exclude-master" className="text-sm cursor-pointer">
          Exclude master recipes
        </label>
      </div>

      <button
        onClick={onRefresh}
        className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded"
        aria-label="Refresh market data"
      >
        Refresh market data
      </button>
    </div>
  )
}
