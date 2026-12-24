# Funeraria Cerda

Monorepo: **SPAs** (Vite + React + TypeScript) para sitio, panel y gestión.

| Carpeta | Rol |
|---------|-----|
| `web/` | Sitio y portales (cliente, empleado, presentación). |
| `admin/` | Panel interno (fallecidos, familiares, catálogos, cobranzas en diseño). |
| `gestion-web/` | Web de gestión unificada (presentación, familias, flujos admin/empleado, enlaces a apps externas). |

```bash
cd web && npm install && npm run dev
cd admin && npm install && npm run dev
cd gestion-web && npm install && npm run dev
```

## Gestión conectada

`gestion-web/` usa las sesiones de Django del backend de Funeraria Cerdá.
Primero levantá Django y PostgreSQL según su README. Después instalá y levantá la app:

```sh
cd gestion-web
npm ci
npm run dev
```

Vite envía `/api/gestion/`, `/admin/` y `/static/` a `http://127.0.0.1:8000`.
Podés cambiar el destino con `DJANGO_PROXY_TARGET` en `.env.local`.
Los usuarios y sus vínculos con las familias o el personal se configuran en Django.

Para producción, ejecutá `npm run build` en `gestion-web/` y serví `dist/` por HTTPS.
El mismo origen debe enviar `/api/gestion/` y `/admin/` a Django y servir su carpeta
`staticfiles/` bajo `/static/`. Las cookies y el token CSRF se emiten del lado de Django.
