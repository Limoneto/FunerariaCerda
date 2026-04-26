/** 8 horas de sesión tras validar PIN */
const TTL_MS = 8 * 60 * 60 * 1000

export const SESSION_CLIENTE_PIN = 'cerda_portal_cliente_until'

export function sessionPinValid(key: string): boolean {
  const raw = sessionStorage.getItem(key)
  if (!raw) return false
  const until = parseInt(raw, 10)
  return !Number.isNaN(until) && Date.now() < until
}

export function setSessionPin(key: string): void {
  sessionStorage.setItem(key, String(Date.now() + TTL_MS))
}

export function clearSessionPin(key: string): void {
  sessionStorage.removeItem(key)
}

/** PIN del portal familias: obligatorio en producción (.env). En desarrollo, valor por defecto si falta. */
export function pinPortalCliente(): string | null {
  const v = import.meta.env.VITE_CLIENTE_PIN?.trim()
  if (v) return v
  if (import.meta.env.DEV) return 'cerda-cliente'
  return null
}
