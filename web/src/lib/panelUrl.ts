/** URL base del panel (ej. https://admin.tufuneraria.com o http://localhost:5174). */
export function funerariaPanelBaseUrl(): string | null {
  const raw = import.meta.env.VITE_FUNERARIA_PANEL_URL?.trim()
  if (raw) {
    try {
      const u = new URL(raw.startsWith('http') ? raw : `https://${raw}`)
      if (u.protocol === 'http:' || u.protocol === 'https:') return u.origin
    } catch {
      return null
    }
  }
  if (import.meta.env.DEV) return 'http://localhost:5174'
  return null
}

export function funerariaPanelEntrarUrl(): string | null {
  const base = funerariaPanelBaseUrl()
  if (!base) return null
  return `${base.replace(/\/$/, '')}/entrar`
}
