import { staffAppUrl } from './externalApps'

/** URL del panel de personal (app en otro repo). @deprecated nombre legacy; usa `staffAppUrl`. */
export function funerariaPanelBaseUrl(): string | null {
  return staffAppUrl()
}

/** Enlace directo al mismo origen configurado para la app de personal. */
export function funerariaPanelEntrarUrl(): string | null {
  return staffAppUrl()
}
