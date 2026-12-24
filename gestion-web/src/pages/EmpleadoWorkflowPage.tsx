import { useMemo, useState } from 'react'
import { RegistrarServicio } from '../components/RegistrarServicio'
import { SeguimientoOperativo } from '../components/SeguimientoSolicitud'
import type { LineaPrestacion } from '../data/types'
import { PanelShell } from '../components/PanelShell'
import { useGestion } from '../data/GestionContext'
import { renderAnuncioHtml } from '../lib/anuncioHtml'

const nav = [{ to: '/empleado', label: 'Personal' }]
const fechaSolicitud = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Argentina/Rio_Gallegos',
})

export function EmpleadoWorkflowPage() {
  const { state, dispatch, session } = useGestion()
  const empleadoCuil = session?.empleadoCuil ?? ''
  const [planByLead, setPlanByLead] = useState<Record<string, string>>({})
  const [insumosByLead, setInsumosByLead] = useState<Record<string, number>>({})
  const [serviciosByLead, setServiciosByLead] = useState<Record<string, number>>({})
  const [prestacionesByLead, setPrestacionesByLead] = useState<Record<string, LineaPrestacion[]>>({})
  const [fotoByLead, setFotoByLead] = useState<Record<string, string>>({})

  const empleado = state.empleados.find((e) => e.cuil === empleadoCuil) ?? null
  const comisionesEmpleado = useMemo(
    () => state.comisionesRegistro.filter((c) => c.empleadoCuil === empleadoCuil),
    [state.comisionesRegistro, empleadoCuil],
  )
  const totalComisionEmpleado = useMemo(
    () => comisionesEmpleado.reduce((a, c) => a + c.comisionMonto, 0),
    [comisionesEmpleado],
  )
  const historialEmpleado = state.historialEventos
  const nuevas = state.leadsFamiliares.filter((lead) => lead.estado === 'nuevo')
  const enTramite = state.leadsFamiliares.filter(
    (lead) => lead.estado === 'en_tramite' && lead.asignadoEmpleadoCuil === empleadoCuil,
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
      titulo="Panel de personal"
      nav={nav}
    >
      <div className="space-y-6">
        <section aria-labelledby="solicitudes-nuevas" className="rounded-sm border border-fn-line bg-white/90 p-4 sm:p-5">
          <h2 id="solicitudes-nuevas" className="font-serif text-xl font-semibold text-fn-deep">Solicitudes nuevas</h2>
          {nuevas.length ? (
            <ul className="mt-3 divide-y divide-fn-line">
              {nuevas.map((lead) => (
                <li key={lead.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <h3 className="font-semibold text-fn-deep">Solicitud de asistencia</h3>
                    <time dateTime={lead.fechaIso} className="text-sm text-fn-muted">{fechaSolicitud.format(new Date(lead.fechaIso))}</time>
                  </div>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'TAKE_LEAD', payload: { leadId: lead.id } })}
                    className="min-h-11 rounded-sm bg-fn-deep px-4 py-2 text-sm font-semibold text-fn-paper hover:bg-fn-accent"
                  >
                    Tomar solicitud
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="mt-2 text-sm text-fn-muted">No hay solicitudes nuevas.</p>}
        </section>
        <SeguimientoOperativo vistaPersonal />
        <section aria-labelledby="mis-solicitudes">
        <h2 id="mis-solicitudes" className="mb-3 font-serif text-xl font-semibold text-fn-deep">Mis solicitudes en trámite</h2>
        {enTramite.length === 0 ? (
          <p className="rounded-sm border border-fn-line bg-white/80 p-5 text-sm text-fn-muted">
            No tenés solicitudes en trámite.
          </p>
        ) : (
          <ul className="grid gap-4">
            {enTramite.map((lead) => {
              const selectedPlan = planByLead[lead.id] ?? state.paquetesFunerarios[0]?.id ?? ''
              const prestaciones = prestacionesByLead[lead.id] ?? []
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
                        {lead.contactoNombre ? 'Contacto: ' + lead.contactoNombre + ' · ' + lead.contactoTelefono : 'Tomá el caso para ver el contacto.'}
                      </p>
                    </div>
                    <p className="rounded-sm border border-fn-line px-3 py-1 text-xs font-semibold uppercase">
                      {lead.estado.replace('_', ' ')}
                    </p>
                  </div>

                  {lead.observaciones ? <p className="mt-3 text-sm text-fn-muted">{lead.observaciones}</p> : null}

                  <div className="mt-4 flex flex-wrap gap-2">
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

                  <div className="mt-5 grid gap-3 rounded-sm border border-fn-line/80 bg-fn-cream/65 p-4 sm:grid-cols-3">
                      <label className="text-sm">
                        Plan
                        <select
                          className="mt-1 block w-full rounded-sm border border-fn-line bg-white px-3 py-2"
                          value={selectedPlan}
                          disabled={prestaciones.length > 0}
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
                      <div className="space-y-2 sm:col-span-3">
                        <RegistrarServicio onAgregar={(linea) => setPrestacionesByLead((prev) => ({
                          ...prev, [lead.id]: [...(prev[lead.id] ?? []), linea],
                        }))} />
                        {prestaciones.length ? (
                          <ul className="space-y-2 rounded border border-fn-line bg-white p-3 text-sm">
                            {prestaciones.map((linea, index) => (
                              <li key={index} className="flex flex-wrap items-center justify-between gap-2">
                                <span>{linea.cantidad} × {state.serviciosCatalogo.find((item) => item.id === linea.servicioId)?.nombre}</span>
                                <button type="button" className="underline" onClick={() => setPrestacionesByLead((prev) => ({
                                  ...prev, [lead.id]: (prev[lead.id] ?? []).filter((_, i) => i !== index),
                                }))}>Quitar servicio</button>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                      <label className="text-sm sm:col-span-3">
                        Foto del fallecido (opcional)
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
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
                        {fotoByLead[lead.id] ? (
                          <img
                            src={fotoByLead[lead.id]}
                            alt="Vista previa fallecido"
                            className="mt-2 h-24 w-20 rounded-sm object-cover ring-1 ring-fn-line"
                          />
                        ) : null}
                      </label>
                      <div className="sm:col-span-3">
                        <button
                          type="button"
                          className="rounded-sm bg-fn-deep px-4 py-2 text-sm font-semibold text-fn-paper hover:bg-fn-accent"
                          disabled={!selectedPlan && !prestaciones.length}
                          onClick={() =>
                            dispatch({
                              type: 'CLOSE_LEAD_TRAMITE',
                              payload: {
                                leadId: lead.id,
                                ...(prestaciones.length ? { prestaciones } : { paqueteId: selectedPlan }),
                                costoInsumosFinal: insumos,
                                costoServiciosFinal: servicios,
                                fotoFallecidoDataUrl: fotoByLead[lead.id],
                              },
                            })
                          }
                        >
                          Cerrar trámite
                        </button>
                      </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
        </section>

        <RegistrarServicio />

        {empleado ? (
          <div className="rounded-sm border border-fn-line bg-white/80 p-4 text-sm">
            <p className="text-fn-muted">
              Sesión de {empleado.nombre} {empleado.apellido}. Comisión personal actual:{' '}
              <strong className="text-fn-deep">{empleado.comisionPorcentajeDefault}%</strong>.
            </p>
            <p className="mt-1 text-fn-muted">
              Comisiones registradas: <strong className="text-fn-deep">{comisionesEmpleado.length}</strong> · Total:{' '}
              <strong className="text-fn-deep">
                ${totalComisionEmpleado.toLocaleString('es-AR')}
              </strong>
            </p>
            {comisionesEmpleado.length ? (
              <ul className="mt-3 divide-y divide-fn-line">
                {comisionesEmpleado.slice(0, 15).map((comision) => (
                  <li key={comision.id} className="flex flex-wrap justify-between gap-2 py-2">
                    <span>{comision.concepto}{comision.cobertura ? ` · ${comision.cobertura}` : ''} · {comision.liquidadaIso ? 'Liquidada' : 'Pendiente'}</span>
                    <strong>${comision.comisionMonto.toLocaleString('es-AR')} · {comision.comisionPorcentaje}%</strong>
                  </li>
                ))}
              </ul>
            ) : null}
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
