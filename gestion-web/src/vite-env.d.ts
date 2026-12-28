/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FAMILY_PORTAL_ORIGIN?: string
  readonly VITE_INTERNAL_PORTAL_ORIGIN?: string
  /** URL absoluta de la app de personal (otro repo). Opcional: VITE_FUNERARIA_PANEL_URL como respaldo. */
  readonly VITE_STAFF_APP_URL?: string
  /** URL absoluta de la consola de administración (otro repo). */
  readonly VITE_ADMIN_APP_URL?: string
  /** @deprecated Usar VITE_STAFF_APP_URL. Si está definida, se usa como URL de la app de personal. */
  readonly VITE_FUNERARIA_PANEL_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
