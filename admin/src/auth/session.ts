const STORAGE_KEY = 'funeraria_admin_session'

export function hasAdminSession(): boolean {
  return sessionStorage.getItem(STORAGE_KEY) === '1'
}

export function setAdminSession(): void {
  sessionStorage.setItem(STORAGE_KEY, '1')
}

export function clearAdminSession(): void {
  sessionStorage.removeItem(STORAGE_KEY)
}

const DEMO_PASSWORD = 'demo'

export function verifyAdminPassword(password: string): boolean {
  const key = import.meta.env.VITE_ADMIN_ACCESS_KEY?.trim()
  if (key) return password === key
  return import.meta.env.DEV && password === DEMO_PASSWORD
}

export function loginPasswordHint(): string | null {
  if (import.meta.env.VITE_ADMIN_ACCESS_KEY?.trim()) {
    return 'Ingresá la clave configurada en el servidor.'
  }
  if (import.meta.env.DEV) {
    return `Modo desarrollo: contraseña «${DEMO_PASSWORD}».`
  }
  return 'Definí VITE_ADMIN_ACCESS_KEY en el build de producción.'
}
