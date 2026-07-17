import { useState } from 'react'
import { generateNames } from '../api'
import ResultsTable from './ResultsTable'

const MIN_COUNT = 1
const MAX_COUNT = 500
const DEFAULT_COUNT = 8
const LARGE_BATCH_THRESHOLD = 50

function clampCount(value) {
  if (!Number.isFinite(value)) return DEFAULT_COUNT
  return Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.round(value)))
}

export default function GenieModal({ onClose }) {
  const [prompt, setPrompt] = useState('')
  const [countInput, setCountInput] = useState(String(DEFAULT_COUNT))
  const [ideas, setIdeas] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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
    if (!prompt.trim()) return

    const count = clampCount(parseInt(countInput, 10))
    setCountInput(String(count))

    setLoading(true)
    setError('')
    try {
      const data = await generateNames(prompt, count)
      // Prepend new ideas; keep previous batches so "give me more" never loses results.
      setIdeas((prev) => [...data.names, ...prev])
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const isLargeBatch = (parseInt(countInput, 10) || 0) > LARGE_BATCH_THRESHOLD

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
            <button type="submit" disabled={loading}>
              {loading ? 'Conjuring…' : ideas.length ? 'Give me more ideas' : 'Generate ideas'}
            </button>
          </div>

          {isLargeBatch && (
            <p className="hint-text">Large batches check many domains and can take a few minutes.</p>
          )}
        </form>

        {error && <p className="error-text">{error}</p>}

        {ideas.length > 0 && (
          <div className="genie-results">
            <ResultsTable rows={ideas} />
          </div>
        )}
      </div>
    </div>
  )
}
