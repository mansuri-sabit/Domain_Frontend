const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'

class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

async function handleResponse(res) {
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new ApiError(data.detail || `Request failed with status ${res.status}`, res.status)
  }
  return res.json()
}

async function post(path, body) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return handleResponse(res)
}

async function get(path) {
  const res = await fetch(`${API_BASE_URL}${path}`)
  return handleResponse(res)
}

export function checkDomain(name) {
  return post('/check-domain', { name })
}

export function generateNames(prompt, count = 8, tlds = null) {
  const body = { prompt, count }
  if (tlds && tlds.length) body.tlds = tlds
  return post('/generate-names', body)
}

export function getGenerationHistory(limit = 100) {
  return get(`/generate-names/history?limit=${limit}`)
}

export { ApiError }
