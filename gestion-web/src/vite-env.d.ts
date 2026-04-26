/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL absoluta de la app de personal (otro repo). Opcional: VITE_FUNERARIA_PANEL_URL como respaldo. */
  readonly VITE_STAFF_APP_URL?: string
  /** URL absoluta de la consola de administración (otro repo). */
  readonly VITE_ADMIN_APP_URL?: string
  /** @deprecated Usar VITE_STAFF_APP_URL. Si está definida, se usa como URL de la app de personal. */
  readonly VITE_FUNERARIA_PANEL_URL?: string
  /** PIN del portal familias (obligatorio en producción; en `npm run dev` hay valor por defecto si falta). */
  readonly VITE_CLIENTE_PIN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
