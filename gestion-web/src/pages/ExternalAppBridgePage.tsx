import { PanelShell } from '../components/PanelShell'
import { adminAppUrl, staffAppUrl } from '../lib/externalApps'

const nav = [
  { to: '/', label: 'Inicio' },
  { to: '/cliente', label: 'Familias' },
  { to: '/empleado', label: 'Personal' },
  { to: '/admin', label: 'Admin' },
]

type Props = { variant: 'staff' | 'admin' }

export function ExternalAppBridgePage({ variant }: Props) {
  const isStaff = variant === 'staff'
  const url = isStaff ? staffAppUrl() : adminAppUrl()
  const titulo = isStaff ? 'Aplicación de personal' : 'Administración'
  const envNombre = isStaff ? 'VITE_STAFF_APP_URL' : 'VITE_ADMIN_APP_URL'
  const alternativaStaff = isStaff ? ' También se acepta VITE_FUNERARIA_PANEL_URL como respaldo.' : ''

  const bulletsStaff = [
    'Registro de fallecidos, muertes y vínculos con atribución al CUIL del empleado.',
    'Comunicados y documentación operativa.',
    'Consulta de comisiones asociadas a sus propias operaciones (el detalle completo lo liquida administración).',
  ]

  const bulletsAdmin = [
    'Visibilidad de quién cargó o se encargó de cada operación.',
    'Stock, mínimos, precios y alertas.',
    'Cadena de suministros: pedidos a proveedores y recepciones.',
    'Planes comerciales: combos que impactan stock al venderse.',
    'Paquetes funerarios y pólizas / planes de seguro (tabla maestra y precios).',
    'Liquidación de comisiones por empleado según ventas y reglas del negocio.',
  ]

  return (
    <PanelShell
      titulo={titulo}
      descripcion="Esta pantalla solo orienta el acceso. La operación real vive en otra aplicación (otro repositorio y despliegue), con permisos propios."
      nav={nav}
    >
      <div className="max-w-2xl space-y-6 rounded-sm border border-fn-gold/20 bg-white/90 p-6 shadow-sm">
        <p className="text-sm text-fn-muted">
          Este sitio público incluye la presentación y el portal familias (PIN). No se cargan aquí datos sensibles de
          gestión interna.
        </p>

        {url ? (
          <div className="space-y-3">
            <p className="text-sm font-medium text-fn-ink">Enlace configurado en <code className="font-mono text-xs">{envNombre}</code>.</p>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center rounded-sm bg-fn-deep px-5 py-3 text-center font-semibold text-fn-paper hover:bg-fn-accent sm:w-auto"
            >
              Abrir aplicación{isStaff ? ' de personal' : ' de administración'}
            </a>
            <p className="text-xs text-fn-muted">Se abre en una pestaña nueva para mantener el sitio familiar abierto.</p>
          </div>
        ) : (
          <div className="rounded-sm border border-fn-line bg-fn-paper/80 p-4 text-sm text-fn-muted">
            <p>
              Definí la variable <code className="font-mono text-xs">{envNombre}</code> en el archivo{' '}
              <code className="font-mono text-xs">.env</code> del build de esta web (URL absoluta con{' '}
              <code className="font-mono text-xs">https://</code>).{alternativaStaff}
            </p>
            <p className="mt-2 text-xs">Ejemplo: {envNombre}=https://staff.tudominio.com</p>
          </div>
        )}

        <div>
          <h2 className="font-serif text-lg font-semibold text-fn-deep">
            {isStaff ? 'Alcance previsto (app personal)' : 'Alcance previsto (app admin)'}
          </h2>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-fn-muted">
            {(isStaff ? bulletsStaff : bulletsAdmin).map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      </div>
    </PanelShell>
  )
}
