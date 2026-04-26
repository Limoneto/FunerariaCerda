import { useMemo, useState } from 'react'
import { PanelShell } from '../components/PanelShell'
import { useMockFuneraria } from '../data/MockFunerariaContext'
import { renderAnuncioHtml } from '../lib/anuncioHtml'

const nav = [
  { to: '/', label: 'Inicio' },
  { to: '/cliente', label: 'Familias' },
  { to: '/empleado', label: 'Personal' },
  { to: '/admin', label: 'Admin' },
]

export function EmpleadoWorkflowPage() {
  const { state, dispatch } = useMockFuneraria()
  const activos = state.empleados.filter((e) => e.activo)
  const [empleadoCuil, setEmpleadoCuil] = useState(activos[0]?.cuil ?? '')
  const [planByLead, setPlanByLead] = useState<Record<string, string>>({})
  const [insumosByLead, setInsumosByLead] = useState<Record<string, number>>({})
  const [serviciosByLead, setServiciosByLead] = useState<Record<string, number>>({})
  const [fotoByLead, setFotoByLead] = useState<Record<string, string>>({})

  const empleado = activos.find((e) => e.cuil === empleadoCuil) ?? null
  const comisionesEmpleado = useMemo(
    () => state.comisionesRegistro.filter((c) => c.empleadoCuil === empleadoCuil),
    [state.comisionesRegistro, empleadoCuil],
  )
  const totalComisionEmpleado = useMemo(
    () => comisionesEmpleado.reduce((a, c) => a + c.comisionMonto, 0),
    [comisionesEmpleado],
  )
  const historialEmpleado = useMemo(
    () =>
      state.historialEventos.filter(
        (h) => h.actor.includes(empleadoCuil) || (h.referenciaId && h.detalle.includes(empleadoCuil)),
      ),
    [state.historialEventos, empleadoCuil],
  )
  const pool = useMemo(
    () =>
      state.leadsFamiliares.filter(
        (l) => l.estado === 'nuevo' || (l.estado === 'en_tramite' && l.asignadoEmpleadoCuil === empleadoCuil),
      ),
    [state.leadsFamiliares, empleadoCuil],
  )

  const abrirAnuncio = (lead: {
    fallecidoNombre: string
    fallecidoApellido: string
    contactoNombre: string
    contactoTelefono: string
  }) => {
    const html = renderAnuncioHtml({
      nombre: lead.fallecidoNombre,
      apellido: lead.fallecidoApellido,
      fecha: new Date().toLocaleDateString('es-AR'),
      contacto: `${lead.contactoNombre} · ${lead.contactoTelefono}`,
    })
    const w = window.open('', '_blank', 'noopener,noreferrer')
    if (!w) return
    w.document.open()
    w.document.write(html)
    w.document.close()
  }

  return (
    <PanelShell
      titulo="Panel personal · Pool de leads"
      descripcion="Tomá leads, acercate a la familia y cerrá el trámite con plan/costos para registrar comisión."
      nav={nav}
    >
      <div className="space-y-6">
        <div className="rounded-sm border border-fn-line bg-white/85 p-4">
          <label className="text-sm font-medium">
            Empleado activo
            <select
              className="mt-1 block w-full rounded-sm border border-fn-line bg-white px-3 py-2"
              value={empleadoCuil}
              onChange={(e) => setEmpleadoCuil(e.target.value)}
            >
              {activos.map((e) => (
                <option key={e.cuil} value={e.cuil}>
                  {e.nombre} {e.apellido} · comisión base {e.comisionPorcentajeDefault}%
                </option>
              ))}
            </select>
          </label>
        </div>

        {pool.length === 0 ? (
          <p className="rounded-sm border border-fn-line bg-white/80 p-5 text-sm text-fn-muted">
            No hay leads pendientes para este empleado.
          </p>
        ) : (
          <ul className="grid gap-4">
            {pool.map((lead) => {
              const selectedPlan = planByLead[lead.id] ?? state.paquetesFunerarios[0]?.id ?? ''
              const pkg = state.paquetesFunerarios.find((p) => p.id === selectedPlan)
              const insumosDefault = pkg?.costoInsumosBase ?? 0
              const serviciosDefault = pkg?.costoServiciosBase ?? 0
              const insumos = insumosByLead[lead.id] ?? insumosDefault
              const servicios = serviciosByLead[lead.id] ?? serviciosDefault

              return (
                <li key={lead.id} className="rounded-sm border border-fn-line bg-white/90 p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.12em] text-fn-gold">{lead.id}</p>
                      <h3 className="font-serif text-xl font-semibold text-fn-deep">
                        {lead.fallecidoNombre} {lead.fallecidoApellido}
                      </h3>
                      <p className="text-sm text-fn-muted">
                        Contacto: {lead.contactoNombre} · {lead.contactoTelefono}
                      </p>
                    </div>
                    <p className="rounded-sm border border-fn-line px-3 py-1 text-xs font-semibold uppercase">
                      {lead.estado.replace('_', ' ')}
                    </p>
                  </div>

                  {lead.observaciones ? <p className="mt-3 text-sm text-fn-muted">{lead.observaciones}</p> : null}

                  <div className="mt-4 flex flex-wrap gap-2">
                    {lead.estado === 'nuevo' ? (
                      <button
                        type="button"
                        onClick={() => dispatch({ type: 'TAKE_LEAD', payload: { leadId: lead.id, empleadoCuil } })}
                        className="rounded-sm bg-fn-deep px-4 py-2 text-sm font-semibold text-fn-paper hover:bg-fn-accent"
                      >
                        Tomar lead
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'SET_LEAD_SOSPECHA',
                          payload: { leadId: lead.id, sospechaBroma: !lead.sospechaBroma },
                        })
                      }
                      className="rounded-sm border border-fn-line px-3 py-2 text-sm hover:bg-fn-line/30"
                    >
                      {lead.sospechaBroma ? 'Quitar sospecha broma' : 'Marcar posible broma'}
                    </button>
                    <button
                      type="button"
                      onClick={() => abrirAnuncio(lead)}
                      className="rounded-sm border border-fn-line px-3 py-2 text-sm hover:bg-fn-line/30"
                    >
                      Ver anuncio HTML
                    </button>
                  </div>

                  {lead.estado === 'en_tramite' ? (
                    <div className="mt-5 grid gap-3 rounded-sm border border-fn-line/80 bg-fn-cream/65 p-4 sm:grid-cols-3">
                      <label className="text-sm">
                        Plan
                        <select
                          className="mt-1 block w-full rounded-sm border border-fn-line bg-white px-3 py-2"
                          value={selectedPlan}
                          onChange={(e) => setPlanByLead((v) => ({ ...v, [lead.id]: e.target.value }))}
                        >
                          {state.paquetesFunerarios.filter((p) => p.activo).map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.nombre} · ${p.precioLista.toLocaleString('es-AR')}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="text-sm">
                        Costo insumos
                        <input
                          type="number"
                          value={insumos}
                          onChange={(e) =>
                            setInsumosByLead((v) => ({ ...v, [lead.id]: Number(e.target.value || 0) }))
                          }
                          className="mt-1 block w-full rounded-sm border border-fn-line bg-white px-3 py-2"
                        />
                      </label>
                      <label className="text-sm">
                        Costo servicios
                        <input
                          type="number"
                          value={servicios}
                          onChange={(e) =>
                            setServiciosByLead((v) => ({ ...v, [lead.id]: Number(e.target.value || 0) }))
                          }
                          className="mt-1 block w-full rounded-sm border border-fn-line bg-white px-3 py-2"
                        />
                      </label>
                      <label className="text-sm sm:col-span-3">
                        Foto del fallecido (opcional)
                        <input
                          type="file"
                          accept="image/*"
                          className="mt-1 block w-full text-sm text-fn-muted file:mr-3 file:rounded-sm file:border-0 file:bg-fn-deep file:px-3 file:py-2 file:font-medium file:text-fn-paper"
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (!file) return
                            const reader = new FileReader()
                            reader.onload = () => {
                              const result = typeof reader.result === 'string' ? reader.result : ''
                              if (!result) return
                              setFotoByLead((v) => ({ ...v, [lead.id]: result }))
                            }
                            reader.readAsDataURL(file)
                          }}
                        />
                        {fotoByLead[lead.id] || lead.fotoFallecidoDataUrl ? (
                          <img
                            src={fotoByLead[lead.id] ?? lead.fotoFallecidoDataUrl}
                            alt="Vista previa fallecido"
                            className="mt-2 h-24 w-20 rounded-sm object-cover ring-1 ring-fn-line"
                          />
                        ) : null}
                      </label>
                      <div className="sm:col-span-3">
                        <button
                          type="button"
                          className="rounded-sm bg-fn-deep px-4 py-2 text-sm font-semibold text-fn-paper hover:bg-fn-accent"
                          onClick={() =>
                            dispatch({
                              type: 'CLOSE_LEAD_TRAMITE',
                              payload: {
                                leadId: lead.id,
                                paqueteId: selectedPlan,
                                costoInsumosFinal: insumos,
                                costoServiciosFinal: servicios,
                                fotoFallecidoDataUrl: fotoByLead[lead.id] ?? lead.fotoFallecidoDataUrl,
                              },
                            })
                          }
                        >
                          Cerrar trámite
                        </button>
                      </div>
                    </div>
                  ) : null}
                </li>
              )
            })}
          </ul>
        )}

        {empleado ? (
          <div className="rounded-sm border border-fn-line bg-white/80 p-4 text-sm">
            <p className="text-fn-muted">
              Sesión simulada como {empleado.nombre} {empleado.apellido}. Comisión personal actual:{' '}
              <strong className="text-fn-deep">{empleado.comisionPorcentajeDefault}%</strong>.
            </p>
            <p className="mt-1 text-fn-muted">
              Comisiones registradas: <strong className="text-fn-deep">{comisionesEmpleado.length}</strong> · Total:{' '}
              <strong className="text-fn-deep">
                ${totalComisionEmpleado.toLocaleString('es-AR')}
              </strong>
            </p>
          </div>
        ) : null}

        {historialEmpleado.length > 0 ? (
          <section className="rounded-sm border border-fn-line bg-white/85 p-4">
            <h3 className="font-serif text-lg font-semibold text-fn-deep">Historial personal</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {historialEmpleado.slice(0, 10).map((h) => (
                <li key={h.id} className="rounded-sm border border-fn-line bg-fn-cream/70 p-2">
                  <p className="font-medium text-fn-deep">{h.detalle}</p>
                  <p className="text-xs text-fn-muted">
                    {new Date(h.fechaIso).toLocaleString('es-AR')}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </PanelShell>
  )
}
