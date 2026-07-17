import { useState } from 'react'
import { checkDomain } from '../api'
import ResultsTable from './ResultsTable'

export default function SearchSection() {
  const [name, setName] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return

    setLoading(true)
    setError('')
    try {
      const data = await checkDomain(name)
      setResult({ name: data.name, domains: data.results })
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="panel">
      <h2>Check domain availability</h2>
      <form className="search-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="e.g. mybrand or mybrand.com"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-label="Domain name"
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Checking…' : 'Check'}
        </button>
      </form>

      {error && <p className="error-text">{error}</p>}

      {result && <ResultsTable rows={[result]} />}
    </section>
  )
}
