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
    if (!response.ok) throw new Error(data.message || 'Request failed')
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export const store = (path, method, body) => request('store/' + path, method, body)
export const cropApi = (path, method, body) => request('crop/' + path, method, body)
