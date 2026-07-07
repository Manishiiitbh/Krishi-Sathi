const cache = {}

export async function reverseGeocode(lat, lng) {
  const key = `${lat.toFixed(5)},${lng.toFixed(5)}`
  if (cache[key]) return cache[key]

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1&zoom=16`,
      { headers: { 'Accept-Language': 'en' } }
    )
    const data = await res.json()
    const addr = data.address || {}
    const parts = [
      addr.village || addr.town || addr.suburb || addr.city_district || '',
      addr.city || addr.county || '',
      addr.state || '',
    ].filter(Boolean)

    const result = parts.length > 0
      ? parts.join(', ')
      : data.display_name?.split(',').slice(0, 3).join(',') || `${lat.toFixed(4)}, ${lng.toFixed(4)}`

    cache[key] = result
    return result
  } catch {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`
  }
}
