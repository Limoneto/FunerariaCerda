/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Si está definida, solo esta clave permite entrar (además de la clave de desarrollo). */
  readonly VITE_ADMIN_ACCESS_KEY?: string
  /** Sitio público para el enlace “Ver presentación” (ej. http://localhost:5173). */
  readonly VITE_PRESENTACION_ORIGIN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
