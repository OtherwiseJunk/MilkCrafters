import { useState, useMemo } from 'react'
import type { CraftResult } from '../types'
import { TEAMCRAFT_TO_JOB } from '../types'

type SortKey = keyof Pick<CraftResult, 'job' | 'itemName' | 'craftCost' | 'sellPrice' | 'profit' | 'profitMarginPct' | 'salesVelocity' | 'score'>

interface Props {
  results: CraftResult[]
}

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: 'job', label: 'Job' },
  { key: 'itemName', label: 'Item Name' },
  { key: 'craftCost', label: 'Craft Cost' },
  { key: 'sellPrice', label: 'Sell Price (after tax)' },
  { key: 'profit', label: 'Profit' },
  { key: 'profitMarginPct', label: 'Margin %' },
  { key: 'salesVelocity', label: 'Sales/Day' },
  { key: 'score', label: 'Score' },
]

function fmt(n: number): string {
  return n.toLocaleString('en-US')
}

export default function ResultsTable({ results }: Props) {
  // null means "no explicit sort chosen yet" — falls back to score desc
  const [sortKey, setSortKey] = useState<SortKey | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir(d => d === 'desc' ? 'asc' : 'desc')
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  const effectiveSortKey: SortKey = sortKey ?? 'score'

  const sorted = useMemo(() => {
    return [...results].sort((a, b) => {
      const av = a[effectiveSortKey]
      const bv = b[effectiveSortKey]
      const cmp = typeof av === 'number' && typeof bv === 'number'
        ? av - bv
        : String(av).localeCompare(String(bv))
      return sortDir === 'desc' ? -cmp : cmp
    })
  }, [results, effectiveSortKey, sortDir])

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left text-gray-300">
        <thead className="bg-gray-700 text-gray-400 uppercase text-xs">
          <tr>
            {COLUMNS.map(col => (
              <th
                key={col.key}
                className="px-4 py-3 cursor-pointer hover:text-white select-none"
                onClick={() => handleSort(col.key)}
              >
                <span>{col.label}</span>
                {effectiveSortKey === col.key && (
                  <span>{sortDir === 'desc' ? ' ▼' : ' ▲'}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 && (
            <tr>
              <td colSpan={COLUMNS.length} className="text-center py-8 text-gray-500">
                No results — adjust filters or load market data
              </td>
            </tr>
          )}
          {sorted.map((r, idx) => (
            <tr
              key={`${r.recipe.id}-${r.itemId}-${idx}`}
              onClick={() => window.open(`https://universalis.app/market/${r.itemId}`, '_blank', 'noopener,noreferrer')}
              className={`border-b border-gray-700 cursor-pointer hover:bg-gray-700 ${
                r.hasCraftableIngredients ? 'bg-yellow-900/30' : 'bg-gray-800'
              }`}
            >
              <td className="px-4 py-2 font-mono">{TEAMCRAFT_TO_JOB[r.job] ?? r.job}</td>
              <td className="px-4 py-2">
                {r.hasCraftableIngredients && (
                  <span title="One or more ingredients are craftable — actual cost may be lower" className="mr-1">⚠️</span>
                )}
                {r.itemName}
              </td>
              <td className="px-4 py-2">{fmt(r.craftCost)}</td>
              <td className="px-4 py-2">{fmt(r.sellPrice)}</td>
              <td className={`px-4 py-2 font-semibold ${r.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {r.profit >= 0 ? '+' : ''}{fmt(r.profit)}
              </td>
              <td className="px-4 py-2">{r.profitMarginPct.toFixed(1)}%</td>
              <td className="px-4 py-2">{r.salesVelocity.toFixed(1)}</td>
              <td className="px-4 py-2">{fmt(Math.round(r.score))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
