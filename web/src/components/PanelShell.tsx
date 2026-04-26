import { NavLink } from 'react-router-dom'
import type { ReactNode } from 'react'
import { SITE } from '../presentacion/site'

const linkClass =
  'rounded-sm px-3 py-2 text-sm font-medium text-fn-muted hover:bg-fn-line/60 hover:text-fn-ink'
const activeClass = 'bg-fn-deep text-fn-paper hover:bg-fn-deep hover:text-fn-paper'

type Props = {
  titulo: string
  descripcion?: string
  nav: { to: string; label: string }[]
  children: ReactNode
}

export function PanelShell({ titulo, descripcion, nav, children }: Props) {
  return (
    <div className="min-h-screen bg-fn-paper text-fn-ink">
      <header className="border-b border-fn-line bg-white/70 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="font-serif text-xl font-semibold text-fn-deep">
              <NavLink to="/" className="hover:text-fn-accent">
                {SITE.name}
              </NavLink>
            </p>
            <h1 className="mt-1 text-lg font-semibold tracking-tight">{titulo}</h1>
            {descripcion ? (
              <p className="mt-1 max-w-xl text-sm text-fn-muted">{descripcion}</p>
            ) : null}
          </div>
          <nav className="flex flex-wrap gap-1 border-t border-fn-line pt-3 sm:border-t-0 sm:pt-0">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `${linkClass} ${isActive ? activeClass : ''}`}
                end={item.to === '/'}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </div>
  )
}
