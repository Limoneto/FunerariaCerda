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

Variables útiles en `gestion-web` (ver `.env.example`): `VITE_STAFF_APP_URL`, `VITE_ADMIN_APP_URL` para enlazar despliegues de `web/` y `admin/` u otros hosts.

Stack previsto del proyecto: integración futura con API (p. ej. Django) y más front si aplica.
