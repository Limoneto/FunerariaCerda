import { useId, useState } from 'react'
import { PanelShell } from '../components/PanelShell'
import { normalizeCuil } from '../data/funerariaSelectors'
import { useMockFuneraria } from '../data/MockFunerariaContext'
import { useClienteVista } from '../data/useClienteVista'

const DEMO_CUIL = '20222333444'

/** Demo: el código que figuraría en el ticket / comprobante tras el cobro (en producción lo valida el servidor). */
const MOCK_TICKET_CODES: Record<string, string> = {
  'FUN-2026-DEMO': DEMO_CUIL,
  'FUN-ROSA': DEMO_CUIL,
}

type AccessMode = 'codigo' | 'cuil'

export function ClientePortal() {
  const formId = useId()
  const { state } = useMockFuneraria()
  const [mode, setMode] = useState<AccessMode>('codigo')
  const [cuilInput, setCuilInput] = useState('')
  const [codeInput, setCodeInput] = useState('')
  const [sessionCuil, setSessionCuil] = useState<string | null>(null)
  const [accessError, setAccessError] = useState<string | null>(null)
  const { familiar, vinculos } = useClienteVista(sessionCuil)

  const resolveCode = (raw: string): string | null => {
    const key = raw.trim().toUpperCase()
    return MOCK_TICKET_CODES[key] ?? null
  }

  const onSubmitCodigo = (e: React.FormEvent) => {
    e.preventDefault()
    const cuil = resolveCode(codeInput)
    if (!cuil) {
      setAccessError(
        'Código no reconocido. En esta demo probá FUN-2026-DEMO o FUN-ROSA (como en un ticket impreso).',
      )
      return
    }
    setAccessError(null)
    setSessionCuil(cuil)
  }

  const onSubmitCuil = (e: React.FormEvent) => {
    e.preventDefault()
    const n = normalizeCuil(cuilInput)
    if (n.length !== 11) {
      setAccessError('El CUIL debe tener exactamente 11 dígitos.')
      return
    }
    setAccessError(null)
    setSessionCuil(n)
  }

  const cerrar = () => {
    setSessionCuil(null)
    setCuilInput('')
    setCodeInput('')
    setAccessError(null)
  }

  const tabBtn = (m: AccessMode, label: string) => (
    <button
      key={m}
      type="button"
      onClick={() => {
        setMode(m)
        setAccessError(null)
      }}
      className={`flex-1 rounded-sm px-3 py-2 text-sm font-medium transition-colors ${
        mode === m ? 'bg-fn-deep text-fn-paper' : 'text-fn-muted hover:bg-fn-line/40'
      }`}
    >
      {label}
    </button>
  )

  return (
    <PanelShell
      titulo="Portal familiar"
      descripcion="Con el código del ticket o comprobante accedés solo a los datos vinculados a ese servicio (demo en memoria)."
      nav={[
        { to: '/', label: 'Inicio' },
        { to: '/cliente', label: 'Cliente' },
        { to: '/empleado', label: 'Empleado' },
        { to: '/admin', label: 'Admin' },
      ]}
    >
      {!sessionCuil ? (
        <div className="mx-auto max-w-md rounded-sm border border-fn-line bg-white/80 p-6 shadow-sm">
          <h2 className="font-serif text-2xl font-semibold text-fn-deep">Ingreso</h2>
          <p className="mt-2 text-sm text-fn-muted">
            En producción, al cobrarte te damos un <strong className="text-fn-deep">código único</strong> para esta
            consulta; no hace falta que conozcas el CUIL. El acceso por CUIL queda como alternativa acotada.
          </p>

          <div className="mt-6 flex gap-1 rounded-sm border border-fn-line bg-fn-paper/50 p-1">
            {tabBtn('codigo', 'Código del ticket')}
            {tabBtn('cuil', 'Con CUIL')}
          </div>

          {mode === 'codigo' ? (
            <form className="mt-6 space-y-4" onSubmit={onSubmitCodigo}>
              <div>
                <label className="block text-sm font-medium" htmlFor={`${formId}-code`}>
                  Código de acceso
                </label>
                <p className="mt-1 text-xs text-fn-muted">
                  Ejemplo impreso: <span className="font-mono font-semibold text-fn-deep">FUN-2026-DEMO</span> o{' '}
                  <span className="font-mono font-semibold text-fn-deep">FUN-ROSA</span>
                </p>
                {accessError ? (
                  <p className="mt-2 text-sm text-red-800" role="alert">
                    {accessError}
                  </p>
                ) : null}
                <input
                  id={`${formId}-code`}
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value)
                    setAccessError(null)
                  }}
                  autoComplete="one-time-code"
                  placeholder="FUN-…"
                  className="mt-2 w-full rounded-sm border border-fn-line bg-white px-3 py-2 font-mono text-fn-ink outline-none ring-fn-gold focus:ring-2"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-sm bg-fn-deep py-2.5 font-semibold text-fn-paper hover:bg-fn-accent"
              >
                Ver mis datos del servicio
              </button>
            </form>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={onSubmitCuil}>
              <div>
                <label className="block text-sm font-medium" htmlFor={`${formId}-cuil`}>
                  CUIL del familiar
                </label>
                <p className="mt-1 text-xs text-fn-muted">
                  Demo con datos cargados:{' '}
                  <button
                    type="button"
                    className="font-mono font-medium text-fn-deep underline decoration-fn-gold underline-offset-2 hover:no-underline"
                    onClick={() => {
                      setCuilInput(DEMO_CUIL)
                      setAccessError(null)
                    }}
                  >
                    {DEMO_CUIL}
                  </button>
                </p>
                {accessError ? (
                  <p className="mt-2 text-sm text-red-800" role="alert">
                    {accessError}
                  </p>
                ) : null}
                <input
                  id={`${formId}-cuil`}
                  value={cuilInput}
                  onChange={(e) => {
                    setCuilInput(e.target.value)
                    setAccessError(null)
                  }}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="20xxxxxxxxx"
                  className="mt-2 w-full rounded-sm border border-fn-line bg-white px-3 py-2 font-mono text-fn-ink outline-none ring-fn-gold focus:ring-2"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-sm bg-fn-deep py-2.5 font-semibold text-fn-paper hover:bg-fn-accent"
              >
                Ver expedientes vinculados
              </button>
            </form>
          )}
        </div>
      ) : !familiar ? (
        <div className="rounded-sm border border-fn-line bg-white/80 p-6">
          <p className="text-fn-muted">No hay un familiar registrado con ese acceso.</p>
          <button
            type="button"
            className="mt-4 text-sm font-medium text-fn-deep underline"
            onClick={cerrar}
          >
            Volver
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-fn-deep">
                {familiar.nombre} {familiar.apellido}
              </h2>
              <p className="mt-1 font-mono text-sm text-fn-muted">CUIL {familiar.cuil}</p>
              <p className="mt-2 text-sm text-fn-muted">
                {familiar.dirección} · Nac. {familiar.fecha_nac}
              </p>
            </div>
            <button
              type="button"
              className="self-start rounded-sm border border-fn-line px-4 py-2 text-sm font-medium hover:bg-fn-line/50"
              onClick={cerrar}
            >
              Cerrar sesión
            </button>
          </div>

          <section aria-labelledby="tel-title">
            <h3 id="tel-title" className="font-serif text-lg font-semibold text-fn-deep">
              Teléfonos
            </h3>
            <ul className="mt-2 list-inside list-disc text-sm text-fn-muted">
              {state.telefonos
                .filter((t) => t.CUIL === familiar.cuil)
                .map((t) => (
                  <li key={t.Telefono} className="font-mono">
                    {t.Telefono}
                  </li>
                ))}
              {state.telefonos.filter((t) => t.CUIL === familiar.cuil).length === 0 ? (
                <li>Sin teléfonos cargados.</li>
              ) : null}
            </ul>
          </section>

          <section aria-labelledby="vinc-title">
            <h3 id="vinc-title" className="font-serif text-xl font-semibold text-fn-deep">
              Familiares a cargo del servicio
            </h3>
            {vinculos.length === 0 ? (
              <p className="mt-3 text-sm text-fn-muted">No hay vínculos registrados.</p>
            ) : (
              <ul className="mt-6 grid gap-6 lg:grid-cols-2">
                {vinculos.map((v) => {
                  const f = v.fallecido
                  if (!f) return null
                  return (
                    <li
                      key={v.parentesco.fallecido + v.parentesco.familiar}
                      className="rounded-sm border border-fn-line bg-white/80 p-5 shadow-sm"
                    >
                      <p className="text-xs font-medium uppercase tracking-wide text-fn-gold">
                        {v.relacion?.detalle ?? 'Relación'}
                      </p>
                      <p className="mt-1 font-serif text-xl font-semibold text-fn-deep">
                        {f.nombre} {f.apellido}
                      </p>
                      <p className="mt-1 font-mono text-xs text-fn-muted">CUIL {f.cuil}</p>
                      <dl className="mt-4 space-y-2 text-sm">
                        <div className="flex justify-between gap-4 border-b border-fn-line/80 py-2">
                          <dt className="text-fn-muted">Nacimiento</dt>
                          <dd>{f.fecha_nac}</dd>
                        </div>
                        <div className="flex justify-between gap-4 border-b border-fn-line/80 py-2">
                          <dt className="text-fn-muted">Estado civil</dt>
                          <dd>{v.estadoCivil?.detalle ?? '—'}</dd>
                        </div>
                        <div className="flex justify-between gap-4 border-b border-fn-line/80 py-2">
                          <dt className="text-fn-muted">Seguro / cobertura</dt>
                          <dd>
                            {v.seguro?.nombre ?? '—'}
                            {v.seguro?.cobertura ? ` · ${v.seguro.cobertura}` : ''}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4 border-b border-fn-line/80 py-2">
                          <dt className="text-fn-muted">Ubicación actual</dt>
                          <dd className="text-right">{f.ubicacion}</dd>
                        </div>
                        {v.muerte ? (
                          <>
                            <div className="flex justify-between gap-4 border-b border-fn-line/80 py-2">
                              <dt className="text-fn-muted">Fecha y hora del fallecimiento</dt>
                              <dd className="text-right">
                                {new Date(v.muerte.fecha_hora).toLocaleString('es-AR')}
                              </dd>
                            </div>
                            <div className="flex justify-between gap-4 border-b border-fn-line/80 py-2">
                              <dt className="text-fn-muted">Lugar del fallecimiento</dt>
                              <dd className="text-right">{v.muerte.ubicacion}</dd>
                            </div>
                            <div className="flex justify-between gap-4 py-2">
                              <dt className="text-fn-muted">Causa registrada</dt>
                              <dd className="text-right">{v.causa?.detalle ?? '—'}</dd>
                            </div>
                          </>
                        ) : (
                          <p className="py-2 text-fn-muted">Sin registro de muerte cargado.</p>
                        )}
                      </dl>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      )}
    </PanelShell>
  )
}
