import { useId, useState } from 'react'
import { PanelShell } from '../components/PanelShell'
import { PortalPinGate } from '../components/PortalPinGate'
import { normalizeCuil } from '../data/funerariaSelectors'
import { useMockFuneraria } from '../data/MockFunerariaContext'
import { useClienteVista } from '../data/useClienteVista'

const DEMO_CUIL = '20222333444'

export function ClientePortal() {
  const formId = useId()
  const { state, dispatch } = useMockFuneraria()
  const [tab, setTab] = useState<'recuperar' | 'cargar'>('recuperar')
  const [cuilInput, setCuilInput] = useState('')
  const [sessionCuil, setSessionCuil] = useState<string | null>(null)
  const [cuilError, setCuilError] = useState<string | null>(null)
  const [leadSent, setLeadSent] = useState(false)
  const [leadForm, setLeadForm] = useState({
    contactoNombre: '',
    contactoTelefono: '',
    familiarCuil: '',
    fallecidoCuil: '',
    fallecidoNombre: '',
    fallecidoApellido: '',
    observaciones: '',
    sospechaBroma: false,
  })
  const { familiar, vinculos } = useClienteVista(sessionCuil)

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const n = normalizeCuil(cuilInput)
    if (n.length !== 11) {
      setCuilError('El CUIL debe tener exactamente 11 dígitos (podés usar el ejemplo de arriba).')
      return
    }
    setCuilError(null)
    setSessionCuil(n)
  }

  const cerrar = () => {
    setSessionCuil(null)
    setCuilInput('')
    setCuilError(null)
  }

  const onLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!leadForm.contactoNombre.trim() || !leadForm.contactoTelefono.trim()) return
    if (!leadForm.fallecidoNombre.trim() || !leadForm.fallecidoApellido.trim()) return
    dispatch({
      type: 'ADD_LEAD_FAMILIAR',
      payload: {
        contactoNombre: leadForm.contactoNombre.trim(),
        contactoTelefono: leadForm.contactoTelefono.trim(),
        familiarCuil: normalizeCuil(leadForm.familiarCuil) || undefined,
        fallecidoCuil: normalizeCuil(leadForm.fallecidoCuil) || undefined,
        fallecidoNombre: leadForm.fallecidoNombre.trim(),
        fallecidoApellido: leadForm.fallecidoApellido.trim(),
        observaciones: leadForm.observaciones.trim() || undefined,
        sospechaBroma: leadForm.sospechaBroma,
      },
    })
    setLeadSent(true)
    setLeadForm({
      contactoNombre: '',
      contactoTelefono: '',
      familiarCuil: '',
      fallecidoCuil: '',
      fallecidoNombre: '',
      fallecidoApellido: '',
      observaciones: '',
      sospechaBroma: false,
    })
  }

  return (
    <PortalPinGate>
    <PanelShell
      titulo="Portal familiar"
      descripcion="Podés recuperar datos del fallecido o cargar una solicitud para que el equipo tome el caso desde el pool."
      nav={[
        { to: '/', label: 'Inicio' },
        { to: '/cliente', label: 'Familias' },
        { to: '/empleado', label: 'Personal' },
        { to: '/admin', label: 'Admin' },
      ]}
    >
      <div className="mb-6 flex gap-2">
        <button
          type="button"
          className={`rounded-sm px-4 py-2 text-sm font-semibold ${tab === 'recuperar' ? 'bg-fn-deep text-fn-paper' : 'border border-fn-line hover:bg-fn-line/30'}`}
          onClick={() => setTab('recuperar')}
        >
          Recuperar datos
        </button>
        <button
          type="button"
          className={`rounded-sm px-4 py-2 text-sm font-semibold ${tab === 'cargar' ? 'bg-fn-deep text-fn-paper' : 'border border-fn-line hover:bg-fn-line/30'}`}
          onClick={() => setTab('cargar')}
        >
          Cargar solicitud
        </button>
      </div>

      {tab === 'cargar' ? (
        <div className="mx-auto max-w-2xl rounded-sm border border-fn-line bg-white/85 p-6 shadow-sm">
          <h2 className="font-serif text-2xl font-semibold text-fn-deep">Solicitud de asistencia</h2>
          <p className="mt-2 text-sm text-fn-muted">
            Esta carga genera una lead en el pool de empleados. Si marcás posible broma, se notifica a administración.
          </p>
          {leadSent ? (
            <p className="mt-4 rounded-sm border border-fn-gold/40 bg-fn-cream px-3 py-2 text-sm text-fn-ink">
              Solicitud enviada. Un empleado tomará el caso para continuar el trámite con la familia.
            </p>
          ) : null}
          <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={onLeadSubmit}>
            <label className="text-sm">
              <span className="mb-1 block font-medium">Contacto familiar</span>
              <input
                value={leadForm.contactoNombre}
                onChange={(e) => setLeadForm((f) => ({ ...f, contactoNombre: e.target.value }))}
                required
                className="w-full rounded-sm border border-fn-line bg-white px-3 py-2 outline-none ring-fn-gold focus:ring-2"
              />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">Teléfono</span>
              <input
                value={leadForm.contactoTelefono}
                onChange={(e) => setLeadForm((f) => ({ ...f, contactoTelefono: e.target.value }))}
                required
                className="w-full rounded-sm border border-fn-line bg-white px-3 py-2 outline-none ring-fn-gold focus:ring-2"
              />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">CUIL familiar (opcional)</span>
              <input
                value={leadForm.familiarCuil}
                onChange={(e) => setLeadForm((f) => ({ ...f, familiarCuil: e.target.value }))}
                className="w-full rounded-sm border border-fn-line bg-white px-3 py-2 font-mono outline-none ring-fn-gold focus:ring-2"
              />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">Nombre fallecido</span>
              <input
                value={leadForm.fallecidoNombre}
                onChange={(e) => setLeadForm((f) => ({ ...f, fallecidoNombre: e.target.value }))}
                required
                className="w-full rounded-sm border border-fn-line bg-white px-3 py-2 outline-none ring-fn-gold focus:ring-2"
              />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">CUIL fallecido (opcional)</span>
              <input
                value={leadForm.fallecidoCuil}
                onChange={(e) => setLeadForm((f) => ({ ...f, fallecidoCuil: e.target.value }))}
                className="w-full rounded-sm border border-fn-line bg-white px-3 py-2 font-mono outline-none ring-fn-gold focus:ring-2"
              />
            </label>
            <label className="text-sm sm:col-span-2">
              <span className="mb-1 block font-medium">Apellido fallecido</span>
              <input
                value={leadForm.fallecidoApellido}
                onChange={(e) => setLeadForm((f) => ({ ...f, fallecidoApellido: e.target.value }))}
                required
                className="w-full rounded-sm border border-fn-line bg-white px-3 py-2 outline-none ring-fn-gold focus:ring-2"
              />
            </label>
            <label className="text-sm sm:col-span-2">
              <span className="mb-1 block font-medium">Observaciones</span>
              <textarea
                rows={3}
                value={leadForm.observaciones}
                onChange={(e) => setLeadForm((f) => ({ ...f, observaciones: e.target.value }))}
                className="w-full rounded-sm border border-fn-line bg-white px-3 py-2 outline-none ring-fn-gold focus:ring-2"
              />
            </label>
            <label className="text-sm sm:col-span-2">
              <input
                type="checkbox"
                checked={leadForm.sospechaBroma}
                onChange={(e) => setLeadForm((f) => ({ ...f, sospechaBroma: e.target.checked }))}
                className="mr-2"
              />
              Marcar como posible broma (notifica a admin)
            </label>
            <button type="submit" className="rounded-sm bg-fn-deep px-4 py-2.5 font-semibold text-fn-paper hover:bg-fn-accent sm:col-span-2">
              Enviar al pool de personal
            </button>
          </form>
        </div>
      ) : !sessionCuil ? (
        <div className="mx-auto max-w-md rounded-sm border border-fn-line bg-white/80 p-6 shadow-sm">
          <h2 className="font-serif text-2xl font-semibold text-fn-deep">Ingreso</h2>
          <p className="mt-2 text-sm text-fn-muted">
            Ingresá el CUIL del familiar registrado (11 dígitos).
            {import.meta.env.DEV ? (
              <>
                {' '}
                Demo:{' '}
                <button
                  type="button"
                  className="font-mono font-medium text-fn-deep underline decoration-fn-gold underline-offset-2 hover:no-underline"
                  onClick={() => {
                    setCuilInput(DEMO_CUIL)
                    setCuilError(null)
                  }}
                >
                  {DEMO_CUIL}
                </button>
              </>
            ) : null}
          </p>
          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <div>
              <label className="block text-sm font-medium" htmlFor={`${formId}-cuil`}>
                CUIL
              </label>
              {cuilError ? (
                <p className="mt-2 text-sm text-red-800" role="alert">
                  {cuilError}
                </p>
              ) : null}
              <input
                id={`${formId}-cuil`}
                value={cuilInput}
                onChange={(e) => {
                  setCuilInput(e.target.value)
                  setCuilError(null)
                }}
                inputMode="numeric"
                autoComplete="off"
                placeholder="20xxxxxxxxx"
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 font-mono text-fn-ink outline-none ring-fn-gold focus:ring-2"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-sm bg-fn-deep py-2.5 font-semibold text-fn-paper hover:bg-fn-accent"
            >
              Ver expedientes vinculados
            </button>
          </form>
        </div>
      ) : !familiar ? (
        <div className="rounded-sm border border-fn-line bg-white/80 p-6">
          <p className="text-fn-muted">No hay un familiar registrado con ese CUIL.</p>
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
    </PortalPinGate>
  )
}
