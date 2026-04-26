/** URLs de las aplicaciones desplegadas en otros repos (personal y administración). */

function normalizeAppUrl(raw: string | undefined): string | null {
  const t = raw?.trim()
  if (!t) return null
  try {
    const u = new URL(t.startsWith('http') ? t : `https://${t}`)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null
    return u.href.replace(/\/$/, '')
  } catch {
    return null
  }
}

/** App de empleados (velatorios, cargas, comisiones propias, etc.). */
export function staffAppUrl(): string | null {
  return (
    normalizeAppUrl(import.meta.env.VITE_STAFF_APP_URL) ??
    normalizeAppUrl(import.meta.env.VITE_FUNERARIA_PANEL_URL)
  )
}

/** Consola admin: stock, suministros, combos, paquetes, seguros, alertas, comisiones por empleado. */
export function adminAppUrl(): string | null {
  return normalizeAppUrl(import.meta.env.VITE_ADMIN_APP_URL)
}
