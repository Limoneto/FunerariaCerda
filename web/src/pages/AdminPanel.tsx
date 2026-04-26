import { useId, useState } from 'react'
import { PanelShell } from '../components/PanelShell'
import { useMockFuneraria } from '../data/MockFunerariaContext'

const ADMIN_KEY = 'funeraria_admin_demo'
const input =
  'mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-fn-ink outline-none ring-fn-gold focus:ring-2'

export function AdminPanel() {
  const id = useId()
  const { state, dispatch } = useMockFuneraria()
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem(ADMIN_KEY) === '1')
  const [pwd, setPwd] = useState('')
  const [tab, setTab] = useState<'ec' | 'seg' | 'causa' | 'rel'>('ec')

  const [ecDet, setEcDet] = useState('')
  const [segNom, setSegNom] = useState('')
  const [segCov, setSegCov] = useState('')
  const [causaDet, setCausaDet] = useState('')
  const [relDet, setRelDet] = useState('')

  const login = (e: React.FormEvent) => {
    e.preventDefault()
    if (pwd.trim().toLowerCase() === 'admin') {
      sessionStorage.setItem(ADMIN_KEY, '1')
      setUnlocked(true)
      setPwd('')
    }
  }

  const logout = () => {
    sessionStorage.removeItem(ADMIN_KEY)
    setUnlocked(false)
  }

  if (!unlocked) {
    return (
      <PanelShell
        titulo="Administración"
        descripcion="Catálogos del sistema (demostración). Contraseña de prueba: admin"
        nav={[
          { to: '/', label: 'Inicio' },
          { to: '/cliente', label: 'Cliente' },
          { to: '/empleado', label: 'Empleado' },
          { to: '/admin', label: 'Admin' },
        ]}
      >
        <form className="mx-auto max-w-sm space-y-4 rounded-sm border border-fn-line bg-white/80 p-6" onSubmit={login}>
          <h2 className="font-serif text-xl font-semibold text-fn-deep">Acceso administrador</h2>
          <div>
            <label className="text-sm font-medium" htmlFor={`${id}-pwd`}>
              Contraseña
            </label>
            <input
              id={`${id}-pwd`}
              type="password"
              className={input}
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          <button type="submit" className="w-full rounded-sm bg-fn-deep py-2.5 font-semibold text-fn-paper hover:bg-fn-accent">
            Entrar
          </button>
        </form>
      </PanelShell>
    )
  }

  const tabs = [
    { id: 'ec' as const, label: 'Estados civiles' },
    { id: 'seg' as const, label: 'Seguros' },
    { id: 'causa' as const, label: 'Causas de muerte' },
    { id: 'rel' as const, label: 'Relaciones' },
  ]

  return (
    <PanelShell
      titulo="Administración"
      descripcion="Altas y bajas de tablas maestras. Los cambios aplican en esta sesión del navegador."
      nav={[
        { to: '/', label: 'Inicio' },
        { to: '/cliente', label: 'Cliente' },
        { to: '/empleado', label: 'Empleado' },
        { to: '/admin', label: 'Admin' },
      ]}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`rounded-sm px-4 py-2 text-sm font-medium ${
                tab === t.id ? 'bg-fn-deep text-fn-paper' : 'text-fn-muted hover:bg-fn-line/50'
              }`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="text-sm text-fn-muted underline hover:text-fn-ink"
          onClick={logout}
        >
          Salir del admin
        </button>
      </div>

      {tab === 'ec' ? (
        <section className="space-y-6">
          <form
            className="flex flex-wrap items-end gap-3 rounded-sm border border-fn-line bg-white/60 p-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (!ecDet.trim()) return
              dispatch({ type: 'ADD_ESTADO_CIVIL', payload: { detalle: ecDet.trim() } })
              setEcDet('')
            }}
          >
            <div className="min-w-[200px] flex-1">
              <label className="text-sm font-medium" htmlFor={`${id}-ec`}>
                Nuevo estado civil
              </label>
              <input id={`${id}-ec`} className={input} value={ecDet} onChange={(e) => setEcDet(e.target.value)} />
            </div>
            <button type="submit" className="rounded-sm bg-fn-deep px-4 py-2 text-sm font-semibold text-fn-paper hover:bg-fn-accent">
              Agregar
            </button>
          </form>
          <ul className="divide-y divide-fn-line rounded-sm border border-fn-line bg-white/80">
            {state.estadosCiviles.map((row) => (
              <li key={row.cod} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <span>
                  <span className="font-mono text-fn-muted">{row.cod}</span> — {row.detalle}
                </span>
                <button
                  type="button"
                  className="text-fn-muted hover:text-fn-ink"
                  onClick={() => dispatch({ type: 'DELETE_ESTADO_CIVIL', payload: row.cod })}
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {tab === 'seg' ? (
        <section className="space-y-6">
          <form
            className="grid gap-3 rounded-sm border border-fn-line bg-white/60 p-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (!segNom.trim()) return
              dispatch({
                type: 'ADD_SEGURO',
                payload: { nombre: segNom.trim(), cobertura: segCov.trim() || undefined },
              })
              setSegNom('')
              setSegCov('')
            }}
          >
            <div className="sm:col-span-2">
              <label className="text-sm font-medium" htmlFor={`${id}-sn`}>
                Nombre / obra social
              </label>
              <input id={`${id}-sn`} className={input} value={segNom} onChange={(e) => setSegNom(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm font-medium" htmlFor={`${id}-sc`}>
                Cobertura (opcional)
              </label>
              <input id={`${id}-sc`} className={input} value={segCov} onChange={(e) => setSegCov(e.target.value)} />
            </div>
            <button
              type="submit"
              className="rounded-sm bg-fn-deep px-4 py-2 text-sm font-semibold text-fn-paper hover:bg-fn-accent sm:col-span-2"
            >
              Agregar seguro
            </button>
          </form>
          <ul className="divide-y divide-fn-line rounded-sm border border-fn-line bg-white/80">
            {state.seguros.map((row) => (
              <li key={row.cod} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <span>
                  <span className="font-mono text-fn-muted">{row.cod}</span> — {row.nombre}
                  {row.cobertura ? ` · ${row.cobertura}` : ''}
                </span>
                <button
                  type="button"
                  className="text-fn-muted hover:text-fn-ink"
                  onClick={() => dispatch({ type: 'DELETE_SEGURO', payload: row.cod })}
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {tab === 'causa' ? (
        <section className="space-y-6">
          <form
            className="flex flex-wrap items-end gap-3 rounded-sm border border-fn-line bg-white/60 p-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (!causaDet.trim()) return
              dispatch({ type: 'ADD_CAUSA', payload: { detalle: causaDet.trim() } })
              setCausaDet('')
            }}
          >
            <div className="min-w-[240px] flex-1">
              <label className="text-sm font-medium" htmlFor={`${id}-ca`}>
                Nueva causa
              </label>
              <input id={`${id}-ca`} className={input} value={causaDet} onChange={(e) => setCausaDet(e.target.value)} />
            </div>
            <button type="submit" className="rounded-sm bg-fn-deep px-4 py-2 text-sm font-semibold text-fn-paper hover:bg-fn-accent">
              Agregar
            </button>
          </form>
          <ul className="divide-y divide-fn-line rounded-sm border border-fn-line bg-white/80">
            {state.causasMuertes.map((row) => (
              <li key={row.codCausaMuerte} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <span>
                  <span className="font-mono text-fn-muted">{row.codCausaMuerte}</span> — {row.detalle}
                </span>
                <button
                  type="button"
                  className="text-fn-muted hover:text-fn-ink"
                  onClick={() => dispatch({ type: 'DELETE_CAUSA', payload: row.codCausaMuerte })}
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {tab === 'rel' ? (
        <section className="space-y-6">
          <form
            className="flex flex-wrap items-end gap-3 rounded-sm border border-fn-line bg-white/60 p-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (!relDet.trim()) return
              dispatch({ type: 'ADD_RELACION', payload: { detalle: relDet.trim() } })
              setRelDet('')
            }}
          >
            <div className="min-w-[240px] flex-1">
              <label className="text-sm font-medium" htmlFor={`${id}-rl`}>
                Nuevo tipo de relación
              </label>
              <input id={`${id}-rl`} className={input} value={relDet} onChange={(e) => setRelDet(e.target.value)} />
            </div>
            <button type="submit" className="rounded-sm bg-fn-deep px-4 py-2 text-sm font-semibold text-fn-paper hover:bg-fn-accent">
              Agregar
            </button>
          </form>
          <ul className="divide-y divide-fn-line rounded-sm border border-fn-line bg-white/80">
            {state.relaciones.map((row) => (
              <li key={row.cod_relacion} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <span>
                  <span className="font-mono text-fn-muted">{row.cod_relacion}</span> — {row.detalle}
                </span>
                <button
                  type="button"
                  className="text-fn-muted hover:text-fn-ink"
                  onClick={() => dispatch({ type: 'DELETE_RELACION', payload: row.cod_relacion })}
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </PanelShell>
  )
}
