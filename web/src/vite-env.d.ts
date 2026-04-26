/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Origen del panel admin (producción). En desarrollo, si está vacío, se usa http://localhost:5174 para el enlace “Acceso personal”. */
  readonly VITE_FUNERARIA_PANEL_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
