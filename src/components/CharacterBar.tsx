import { useState } from 'react'
import type { CharacterData, JobLevels, JobAbbreviation } from '../types'
import { JOB_ABBREVIATIONS, JOB_TO_TEAMCRAFT } from '../types'
import { loadCharacter } from '../api/xivapi'

interface Props {
  onCharacterLoaded: (char: CharacterData) => void
  onActiveJobsChange: (activeJobs: Set<number>) => void
}

const DEFAULT_JOB_LEVELS: JobLevels = { CRP: 100, BSM: 100, ARM: 100, GSM: 100, LTW: 100, WVR: 100, ALC: 100, CUL: 100 }

export default function CharacterBar({ onCharacterLoaded, onActiveJobsChange }: Props) {
  const [state, setState] = useState<'lookup' | 'loaded' | 'manual'>('lookup')
  const [name, setName] = useState('')
  const [server, setServer] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [character, setCharacter] = useState<CharacterData | null>(null)
  const [manualLevels, setManualLevels] = useState<JobLevels>(DEFAULT_JOB_LEVELS)
  const [activeJobs, setActiveJobs] = useState<Set<number>>(
    new Set(Object.values(JOB_TO_TEAMCRAFT))
  )

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const char = await loadCharacter(name, server)
      setCharacter(char)
      setManualLevels(char.jobLevels)
      const jobs = new Set(
        JOB_ABBREVIATIONS.filter(abbr => char.jobLevels[abbr] > 0).map(abbr => JOB_TO_TEAMCRAFT[abbr])
      )
      setActiveJobs(jobs)
      onActiveJobsChange(jobs)
      onCharacterLoaded(char)
      setState('loaded')
    } catch {
      setError("Couldn't reach character data — enter job levels manually below")
      setState('manual')
    } finally {
      setLoading(false)
    }
  }

  function handleManualSave(e: React.FormEvent) {
    e.preventDefault()
    const syntheticChar: CharacterData = {
      id: 'manual',
      name: name || 'Manual Entry',
      server: server || '',
      jobLevels: manualLevels,
    }
    setCharacter(syntheticChar)
    const jobs = new Set(
      JOB_ABBREVIATIONS.filter(abbr => manualLevels[abbr] > 0).map(abbr => JOB_TO_TEAMCRAFT[abbr])
    )
    setActiveJobs(jobs)
    onActiveJobsChange(jobs)
    onCharacterLoaded(syntheticChar)
    setState('loaded')
  }

  function toggleJob(teamcraftJob: number) {
    const next = new Set(activeJobs)
    if (next.has(teamcraftJob)) { next.delete(teamcraftJob) } else { next.add(teamcraftJob) }
    setActiveJobs(next)
    onActiveJobsChange(next)
  }

  if (state === 'lookup') {
    return (
      <div className="bg-gray-800 text-white p-4 rounded-lg">
        <form onSubmit={handleLookup} className="flex gap-2 items-end flex-wrap">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Character Name</label>
            <input
              className="bg-gray-700 text-white px-3 py-2 rounded"
              placeholder="Character name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Server</label>
            <input
              className="bg-gray-700 text-white px-3 py-2 rounded"
              placeholder="Server"
              value={server}
              onChange={e => setServer(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded disabled:opacity-50"
          >
            {loading ? 'Loading…' : 'Load Character'}
          </button>
        </form>
      </div>
    )
  }

  if (state === 'manual') {
    return (
      <div className="bg-gray-800 text-white p-4 rounded-lg">
        {error && (
          <div className="bg-yellow-700 text-yellow-100 px-3 py-2 rounded mb-3 text-sm">
            {error}
          </div>
        )}
        <form onSubmit={handleManualSave}>
          <div className="grid grid-cols-4 gap-2 mb-3">
            {JOB_ABBREVIATIONS.map(abbr => (
              <div key={abbr}>
                <label className="block text-xs text-gray-400 mb-1" htmlFor={`manual-${abbr}`}>{abbr}</label>
                <input
                  id={`manual-${abbr}`}
                  type="number"
                  min={0}
                  max={100}
                  className="bg-gray-700 text-white px-2 py-1 rounded w-full"
                  value={manualLevels[abbr]}
                  onChange={e => setManualLevels(prev => ({ ...prev, [abbr]: Number(e.target.value) }))}
                  aria-label={abbr}
                />
              </div>
            ))}
          </div>
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded">
            Save
          </button>
        </form>
      </div>
    )
  }

  // loaded state
  return (
    <div className="bg-gray-800 text-white p-4 rounded-lg flex flex-wrap items-center gap-4">
      {character?.avatarUrl && (
        <img src={character.avatarUrl} alt={character.name} className="w-12 h-12 rounded-full" />
      )}
      <div>
        <div className="font-semibold">{character?.name}</div>
        <div className="text-sm text-gray-400">{character?.server}</div>
      </div>
      <div className="flex gap-1 flex-wrap">
        {JOB_ABBREVIATIONS.map(abbr => {
          const tcJob = JOB_TO_TEAMCRAFT[abbr]
          const level = character?.jobLevels[abbr] ?? 0
          const isActive = activeJobs.has(tcJob)
          return (
            <button
              key={abbr}
              onClick={() => toggleJob(tcJob)}
              className={`px-2 py-1 rounded text-sm font-mono ${
                isActive && level > 0
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-600 text-gray-400'
              }`}
            >
              <span>{abbr}</span>
              <span className="ml-1 text-xs">{level}</span>
            </button>
          )
        })}
      </div>
      <div className="flex gap-2 text-sm ml-auto">
        <button onClick={() => setState('manual')} className="text-gray-400 hover:text-white underline">
          Edit manually
        </button>
        <button onClick={() => setState('lookup')} className="text-gray-400 hover:text-white underline">
          Change character
        </button>
      </div>
    </div>
  )
}
