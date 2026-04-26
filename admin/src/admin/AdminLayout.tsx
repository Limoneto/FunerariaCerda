import { useEffect, type ReactNode } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { clearAdminSession } from '../auth/session'
import { presentacionOrigin } from '../lib/presentacionUrl'

const navClass =
  'inline-flex shrink-0 items-center whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors'

function NavItem({
  to,
  children,
  end,
  layout = 'sidebar',
}: {
  to: string
  children: string
  end?: boolean
  layout?: 'sidebar' | 'bar'
}) {
  const width = layout === 'sidebar' ? 'md:w-full md:justify-start' : ''
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `${navClass} ${width} ${
          isActive
            ? 'bg-ad-border text-ad-text'
            : 'text-ad-muted hover:bg-ad-surface hover:text-ad-text'
        }`
      }
    >
      {children}
    </NavLink>
  )
}

function NavSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-4 first:mt-0">
      <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-ad-muted">{title}</p>
      <div className="flex flex-col gap-0.5">{children}</div>
    </div>
  )
}

function MobileNavSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-b border-ad-border/60 py-2 last:border-b-0">
      <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-ad-muted">{title}</p>
      <div className="flex flex-wrap gap-1">{children}</div>
    </div>
  )
}

export default function AdminLayout() {
  const navigate = useNavigate()
  const web = presentacionOrigin()

  useEffect(() => {
    const prev = document.title
    document.title = 'Funeraria · Panel interno'
    return () => {
      document.title = prev
    }
  }, [])

  return (
    <div className="flex min-h-svh">
      <aside className="hidden w-60 shrink-0 border-r border-ad-border bg-ad-surface md:flex md:flex-col">
        <div className="border-b border-ad-border p-4">
          <p className="text-sm font-semibold text-ad-text">Funeraria</p>
          <p className="mt-0.5 text-xs text-ad-muted">Panel interno · por secciones</p>
        </div>
        <nav className="flex flex-1 flex-col overflow-y-auto px-2 pb-2 pt-1">
          <NavSection title="Resumen">
            <NavItem to="/" end>
              Inicio
            </NavItem>
          </NavSection>
          <NavSection title="Personas y expedientes">
            <NavItem to="/fallecidos">Fallecidos</NavItem>
            <NavItem to="/familiares">Familiares</NavItem>
          </NavSection>
          <NavSection title="Datos maestros">
            <NavItem to="/catalogos">Catálogos</NavItem>
          </NavSection>
          <NavSection title="Cobranzas y fiscal">
            <NavItem to="/cobranzas">Cobranzas y AFIP</NavItem>
          </NavSection>
        </nav>
        <div className="border-t border-ad-border p-2">
          {web ? (
            <a
              href={web}
              className="block rounded-md px-3 py-2 text-sm text-ad-accent hover:underline"
            >
              Ver sitio público
            </a>
          ) : null}
          <button
            type="button"
            className="mt-1 w-full rounded-md px-3 py-2 text-left text-sm text-ad-muted hover:bg-ad-border hover:text-ad-text"
            onClick={() => {
              clearAdminSession()
              void navigate('/entrar', { replace: true })
            }}
          >
            Salir
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-ad-border bg-ad-surface/80 px-4 py-3 backdrop-blur md:hidden">
          <p className="text-sm font-semibold text-ad-text">Panel funeraria</p>
          <button
            type="button"
            className="text-sm text-ad-muted"
            onClick={() => {
              clearAdminSession()
              void navigate('/entrar', { replace: true })
            }}
          >
            Salir
          </button>
        </header>
        <nav className="border-b border-ad-border bg-ad-surface px-2 py-1 md:hidden">
          <MobileNavSection title="Resumen">
            <NavItem to="/" end layout="bar">
              Inicio
            </NavItem>
          </MobileNavSection>
          <MobileNavSection title="Personas">
            <NavItem to="/fallecidos" layout="bar">
              Fallecidos
            </NavItem>
            <NavItem to="/familiares" layout="bar">
              Familiares
            </NavItem>
          </MobileNavSection>
          <MobileNavSection title="Maestros">
            <NavItem to="/catalogos" layout="bar">
              Catálogos
            </NavItem>
          </MobileNavSection>
          <MobileNavSection title="Cobranzas">
            <NavItem to="/cobranzas" layout="bar">
              AFIP / cuotas
            </NavItem>
            {web ? (
              <a href={web} className={`${navClass} shrink-0 text-ad-accent hover:underline`}>
                Público
              </a>
            ) : null}
          </MobileNavSection>
        </nav>
        <main className="flex-1 overflow-auto p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
