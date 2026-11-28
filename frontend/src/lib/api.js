import { API_BASE_URL } from '@/config/api'

export async function request(path, method = 'GET', body) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/${path}`, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: JSON.stringify(body)
    })
    const data = await response.json()
    if (!response.ok) throw Object.assign(new Error(data.message || 'Request failed'), {status: response.status})
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function store(path, method, body) {
  const result = await request('store/' + path, method, body)
  if (result.error?.status === 401 && !['me', 'login', 'register'].includes(path)) {
    window.dispatchEvent(new Event('ks:check-session'))
  }
  return result
}
export const cropApi = (path, method, body) => request('crop/' + path, method, body)
