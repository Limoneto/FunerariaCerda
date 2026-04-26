import { NavLink } from 'react-router-dom'
import type { ReactNode } from 'react'
import { BrandLogo } from './BrandLogo'

const linkClass =
  'rounded-sm px-3 py-2 text-sm font-medium text-fn-paper/85 transition-colors hover:bg-fn-gold/15 hover:text-fn-gold'
const activeClass =
  'bg-fn-gold/18 text-fn-gold ring-1 ring-fn-gold/35 hover:bg-fn-gold/22 hover:text-fn-gold'

type Props = {
  titulo: string
  descripcion?: string
  nav: { to: string; label: string }[]
  children: ReactNode
}

export function PanelShell({ titulo, descripcion, nav, children }: Props) {
  return (
    <div className="min-h-screen bg-fn-paper text-fn-ink">
      <header className="border-b border-fn-gold/20 bg-[linear-gradient(90deg,#080706_0%,#0e0c0a_50%,#14110d_100%)] backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <NavLink
              to="/"
              className="inline-flex items-center gap-3 rounded-sm outline-none ring-fn-gold focus-visible:ring-2"
            >
              <BrandLogo size="sm" tone="dark" />
              <span className="sr-only">Funeraria Cerda</span>
            </NavLink>
            <h1 className="mt-2 text-lg font-semibold tracking-tight text-fn-paper">{titulo}</h1>
            {descripcion ? (
              <p className="mt-1 max-w-xl text-sm text-fn-paper/75">{descripcion}</p>
            ) : null}
          </div>
          <nav className="flex flex-wrap gap-1 border-t border-fn-gold/20 pt-3 sm:border-t-0 sm:pt-0">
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
