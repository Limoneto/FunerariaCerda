export function presentacionOrigin(): string | null {
  const raw = import.meta.env.VITE_PRESENTACION_ORIGIN?.trim()
  if (raw) {
    try {
      const u = new URL(raw.startsWith('http') ? raw : `https://${raw}`)
      if (u.protocol === 'http:' || u.protocol === 'https:') return u.origin
    } catch {
      return null
    }
  }
  if (import.meta.env.DEV) return 'http://localhost:5173'
  return null
}
