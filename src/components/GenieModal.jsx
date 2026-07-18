import { useEffect, useState } from 'react'
import { generateNames, getGenerationHistory } from '../api'
import ResultsTable from './ResultsTable'

const MIN_COUNT = 1
const MAX_COUNT = 500
const DEFAULT_COUNT = 8
const LARGE_BATCH_THRESHOLD = 50
// Kept in sync with the backend's default SUPPORTED_TLDS (see .env.example).
const AVAILABLE_TLDS = ['com', 'in']

function clampCount(value) {
  if (!Number.isFinite(value)) return DEFAULT_COUNT
  return Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.round(value)))
}

export default function GenieModal({ onClose }) {
  const [prompt, setPrompt] = useState('')
  const [countInput, setCountInput] = useState(String(DEFAULT_COUNT))
  const [selectedTlds, setSelectedTlds] = useState(AVAILABLE_TLDS)
  const [ideas, setIdeas] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showAvailableOnly, setShowAvailableOnly] = useState(false)

  useEffect(() => {
    // Best-effort: past generations are a convenience, not core functionality —
    // a failed/slow history fetch shouldn't block using the Genie right away.
    getGenerationHistory()
      .then((data) => setIdeas(data.names))
      .catch(() => {})
  }, [])

  function toggleTld(tld) {
    setSelectedTlds((prev) =>
      prev.includes(tld) ? prev.filter((t) => t !== tld) : [...prev, tld],
    )
  }

  function handleCountChange(e) {
    const value = e.target.value
    // Allow the field to be freely edited (including cleared) while typing;
    // clamping happens on blur/submit so users aren't fighting the cursor.
    if (value === '' || /^\d+$/.test(value)) {
      setCountInput(value)
    }
  }

  function handleCountBlur() {
    setCountInput(String(clampCount(parseInt(countInput, 10))))
  }

  async function handleGenerate(e) {
    e?.preventDefault()
    if (!prompt.trim() || selectedTlds.length === 0) return

    const count = clampCount(parseInt(countInput, 10))
    setCountInput(String(count))

    setLoading(true)
    setError('')
    try {
      const data = await generateNames(prompt, count, selectedTlds)
      // Prepend new ideas; keep previous batches so "give me more" never loses results.
      setIdeas((prev) => [...data.names, ...prev])
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const isLargeBatch = (parseInt(countInput, 10) || 0) > LARGE_BATCH_THRESHOLD

  // Show only the available domain(s) within each name; names with nothing
  // available under the current filter drop out entirely rather than showing
  // an empty row.
  const displayedIdeas = showAvailableOnly
    ? ideas
        .map((idea) => ({
          ...idea,
          domains: Object.fromEntries(
            Object.entries(idea.domains).filter(([, status]) => status === 'available'),
          ),
        }))
        .filter((idea) => Object.keys(idea.domains).length > 0)
    : ideas

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal genie-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>✨ Genie — AI name ideas</h2>
          <button type="button" className="close-button" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <form className="genie-form" onSubmit={handleGenerate}>
          <textarea
            placeholder="Describe your business, e.g. &quot;a real estate business in Mumbai&quot;"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
          />

          <fieldset className="tld-filter">
            <legend>Check TLDs</legend>
            {AVAILABLE_TLDS.map((tld) => (
              <label key={tld} className="tld-checkbox">
                <input
                  type="checkbox"
                  checked={selectedTlds.includes(tld)}
                  onChange={() => toggleTld(tld)}
                />
                .{tld}
              </label>
            ))}
          </fieldset>

          <div className="genie-controls">
            <label className="count-field">
              Number of domains
              <input
                type="number"
                min={MIN_COUNT}
                max={MAX_COUNT}
                value={countInput}
                onChange={handleCountChange}
                onBlur={handleCountBlur}
              />
            </label>
            <button type="submit" disabled={loading || selectedTlds.length === 0}>
              {loading ? 'Conjuring…' : ideas.length ? 'Give me more ideas' : 'Generate ideas'}
            </button>
          </div>

          {selectedTlds.length === 0 && (
            <p className="error-text">Select at least one TLD to check.</p>
          )}

          {isLargeBatch && (
            <p className="hint-text">Large batches check many domains and can take a few minutes.</p>
          )}
        </form>

        {error && <p className="error-text">{error}</p>}

        {ideas.length > 0 && (
          <div className="genie-results">
            <label className="tld-checkbox available-only-toggle">
              <input
                type="checkbox"
                checked={showAvailableOnly}
                onChange={(e) => setShowAvailableOnly(e.target.checked)}
              />
              Show available only
            </label>

            {displayedIdeas.length > 0 ? (
              <ResultsTable rows={displayedIdeas} />
            ) : (
              <p className="hint-text">No available domains among the current results.</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
