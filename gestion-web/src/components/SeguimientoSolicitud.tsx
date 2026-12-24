import { useEffect, useRef, useState, type FormEvent } from 'react'
import { documentoUrl, useGestion } from '../data/GestionContext'
import type { LeadFamiliar } from '../data/types'

const zona = 'America/Argentina/Rio_Gallegos'
const detalleFecha = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'short', timeStyle: 'short', timeZone: zona,
})
const fechaLocal = new Intl.DateTimeFormat('sv-SE', {
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: zona,
})
const diaLocal = new Intl.DateTimeFormat('sv-SE', {
  year: 'numeric', month: '2-digit', day: '2-digit', timeZone: zona,
})
const inputClass = 'mt-1 block w-full rounded-sm border border-fn-line bg-white p-2'
const botonClass = 'rounded-sm bg-fn-deep px-3 py-2 font-semibold text-fn-paper disabled:opacity-60'
const estados: Record<LeadFamiliar['estado'], string> = {
  nuevo: 'Recibida', tomado: 'En trámite', en_tramite: 'En trámite',
  cerrado: 'Finalizada', descartado_broma: 'Cerrada',
}
const hitos = { lead_creada: 'Recibida', lead_tomada: 'Tomada por el equipo', lead_cerrada: 'Finalizada' }

function nombre(lead: LeadFamiliar) {
  return [lead.fallecidoNombre, lead.fallecidoApellido].filter(Boolean).join(' ')
}

function leerPdf(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => resolve(String(reader.result).split(',', 2)[1])
    reader.readAsDataURL(file)
  })
}

function Documentos({ lead, adjuntar = false }: { lead: LeadFamiliar; adjuntar?: boolean }) {
  const { dispatch } = useGestion()
  const [ocupado, setOcupado] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const envio = useRef<{ archivo: File; id: string } | null>(null)

  async function subir(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const archivo = form.querySelector('input')?.files?.[0]
    if (!archivo || !archivo.name.toLowerCase().endsWith('.pdf') || archivo.size > 2 * 1024 * 1024) {
      setMensaje('Seleccioná un PDF de hasta 2 MB.')
      return
    }
    setOcupado(true)
    setMensaje('')
    if (envio.current?.archivo !== archivo) envio.current = { archivo, id: crypto.randomUUID() }
    try {
      const guardado = await dispatch({
        type: 'ADJUNTAR_DOCUMENTO',
        payload: { leadId: lead.id, id: envio.current.id, nombre: archivo.name, contenido: await leerPdf(archivo) },
      })
      if (guardado) {
        form.reset()
        envio.current = null
        setMensaje('Se adjuntó el documento.')
      }
    } catch {
      setMensaje('No se pudo leer el archivo.')
    } finally {
      setOcupado(false)
    }
  }

  return (
    <div className="mt-3 space-y-2 border-t border-fn-line pt-3">
      <h4 className="font-semibold">Documentación</h4>
      {(lead.documentos ?? []).length ? (
        <ul className="space-y-1">
          {lead.documentos?.map((doc) => (
            <li key={doc.id}>
              <a className="break-all underline" href={documentoUrl(lead.id, doc.id)} download>{doc.nombre}</a>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-fn-muted">Sin documentos adjuntos.</p>}
      {adjuntar && lead.estado !== 'cerrado' && (lead.documentos ?? []).length < 10 ? (
        <form className="space-y-2" onSubmit={subir}>
          <label className="block text-sm">
            Adjuntar un PDF de hasta 2 MB
            <input type="file" accept=".pdf,application/pdf" required className={inputClass} />
          </label>
          <button type="submit" className={botonClass} disabled={ocupado}>{ocupado ? 'Adjuntando…' : 'Adjuntar PDF'}</button>
        </form>
      ) : null}
      {mensaje ? <p role="status" className="text-sm">{mensaje}</p> : null}
    </div>
  )
}

export function SeguimientoFamiliar({ lead }: { lead: LeadFamiliar }) {
  const eventos = lead.seguimiento ?? []
  return (
    <details className="border-b border-fn-line pb-3">
      <summary className="cursor-pointer">
        <strong>{nombre(lead)}</strong>
        <span className="ml-2 text-sm text-fn-muted">{estados[lead.estado]}</span>
      </summary>
      <div className="pt-2">
        <ol className="space-y-1 text-sm">
          {eventos.length ? eventos.map((hito) => (
            <li key={hito.tipo}>{hitos[hito.tipo]} · {detalleFecha.format(new Date(hito.fechaIso))}</li>
          )) : <li>{estados[lead.estado]} · {detalleFecha.format(new Date(lead.fechaIso))}</li>}
        </ol>
        {lead.velatorio ? (
          <p className="mt-2 text-sm">Velatorio en {lead.velatorio.sala} · {detalleFecha.format(new Date(lead.velatorio.fechaIso))}</p>
        ) : null}
        <Documentos lead={lead} adjuntar />
      </div>
    </details>
  )
}

function EditarSolicitud({ lead }: { lead: LeadFamiliar }) {
  const { dispatch } = useGestion()
  const [guardando, setGuardando] = useState(false)
  const [tareaOcupada, setTareaOcupada] = useState(false)
  const tareaPendiente = useRef<{ titulo: string; id: string } | null>(null)

  async function guardarVelatorio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setGuardando(true)
    await dispatch({
      type: 'AGENDAR_VELATORIO',
      payload: { leadId: lead.id, fecha: String(form.get('fecha') || '') || null, sala: String(form.get('sala') || '') },
    })
    setGuardando(false)
  }

  async function agregarTarea(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const titulo = String(new FormData(form).get('tarea') || '').trim()
    if (!titulo) return
    setTareaOcupada(true)
    if (tareaPendiente.current?.titulo !== titulo) tareaPendiente.current = { titulo, id: crypto.randomUUID() }
    if (await dispatch({ type: 'AGREGAR_TAREA', payload: { leadId: lead.id, ...tareaPendiente.current } })) {
      tareaPendiente.current = null
      form.reset()
    }
    setTareaOcupada(false)
  }

  return (
    <div className="mt-3 space-y-3">
      {lead.estado === 'en_tramite' ? (
        <form onSubmit={guardarVelatorio} className="grid gap-2 sm:grid-cols-2" key={lead.velatorio ? lead.velatorio.fechaIso + '|' + lead.velatorio.sala : 'sin-velatorio'}>
          <label className="text-sm">
            Fecha y hora del velatorio
            <input type="datetime-local" name="fecha" className={inputClass}
              defaultValue={lead.velatorio ? fechaLocal.format(new Date(lead.velatorio.fechaIso)).replace(' ', 'T') : ''} />
          </label>
          <label className="text-sm">
            Sala del velatorio
            <input name="sala" className={inputClass} maxLength={140} defaultValue={lead.velatorio?.sala ?? ''} />
          </label>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button type="submit" className={botonClass} disabled={guardando}>Guardar velatorio</button>
            {lead.velatorio ? (
              <button type="button" className="underline" disabled={guardando} onClick={async () => {
                setGuardando(true)
                await dispatch({ type: 'AGENDAR_VELATORIO', payload: { leadId: lead.id, fecha: null, sala: '' } })
                setGuardando(false)
              }}>Quitar de la agenda</button>
            ) : null}
          </div>
        </form>
      ) : null}
      <div>
        <h4 className="font-semibold">Tareas</h4>
        <ul className="mt-2 space-y-1">
          {lead.tareas?.map((task) => (
            <li key={task.id}>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={task.completada} disabled={tareaOcupada || lead.estado !== 'en_tramite'}
                  onChange={async (event) => {
                    setTareaOcupada(true)
                    await dispatch({ type: 'COMPLETAR_TAREA', payload: {
                      leadId: lead.id, id: task.id, completada: event.currentTarget.checked,
                    } })
                    setTareaOcupada(false)
                  }} />
                {task.titulo}
              </label>
            </li>
          ))}
        </ul>
        {lead.estado === 'en_tramite' ? (
          <form onSubmit={agregarTarea} className="mt-2 flex flex-wrap items-end gap-2">
            <label className="min-w-0 flex-1 text-sm">
              Nueva tarea
              <input name="tarea" required maxLength={160} className={inputClass} />
            </label>
            <button type="submit" disabled={tareaOcupada} className={botonClass}>Agregar tarea</button>
          </form>
        ) : null}
      </div>
      <Documentos lead={lead} />
    </div>
  )
}

export function SeguimientoOperativo({ vistaPersonal = false }: { vistaPersonal?: boolean }) {
  const { state, session } = useGestion()
  const [mostrarCerradas, setMostrarCerradas] = useState(false)
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setAhora(Date.now()), 60_000)
    return () => window.clearInterval(timer)
  }, [])
  const casos = state.leadsFamiliares.filter((lead) =>
    session?.role === 'admin' || lead.asignadoEmpleadoCuil === session?.empleadoCuil)
  const fechaHoy = diaLocal.format(ahora)
  const agenda = casos.flatMap((lead) => {
    if (!lead.velatorio) return []
    const fecha = new Date(lead.velatorio.fechaIso)
    const dia = diaLocal.format(fecha)
    if (vistaPersonal ? dia < fechaHoy : fecha.valueOf() < ahora) return []
    return [{ ...lead.velatorio, id: lead.id, nombre: nombre(lead), dia, hora: fecha.valueOf() }]
  }).sort((a, b) => a.hora - b.hora)
  const agendaHoy = agenda.filter((turno) => turno.dia === fechaHoy)
  const agendaProxima = vistaPersonal ? agenda.filter((turno) => turno.dia > fechaHoy) : agenda
  const pendientes = casos.filter((lead) => lead.estado === 'en_tramite').flatMap((lead) =>
    (lead.tareas ?? []).filter((tarea) => !tarea.completada).map((tarea) => ({ lead, tarea })),
  )
  const visibles = casos.filter((lead) => lead.estado !== 'cerrado' || mostrarCerradas)
  const listaAgenda = (turnos: typeof agenda, sinTurnos: string) => turnos.length ? (
    <ul className="mt-2 space-y-2 text-sm">
      {turnos.map((turno) => (
        <li key={turno.id}>
          <time dateTime={turno.fechaIso} className="font-medium">{detalleFecha.format(turno.hora)}</time>
          {' · '}{turno.sala}{' · '}{turno.nombre}
        </li>
      ))}
    </ul>
  ) : <p className="mt-2 text-sm text-fn-muted">{sinTurnos}</p>

  return (
    <section className="rounded-sm border border-fn-line bg-white/90 p-5">
      {vistaPersonal ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <h2 className="font-serif text-xl font-semibold">Velatorios de hoy</h2>
            {listaAgenda(agendaHoy, 'No tenés velatorios agendados para hoy.')}
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer font-medium">Próximos velatorios</summary>
              {listaAgenda(agendaProxima, 'No hay velatorios próximos.')}
            </details>
          </div>
          <div>
            <h2 className="font-serif text-xl font-semibold">Tareas pendientes</h2>
            {pendientes.length ? (
              <ul className="mt-2 divide-y divide-fn-line">
                {pendientes.map(({ lead, tarea }) => (
                  <li key={tarea.id}>
                    <button type="button" className="min-h-11 py-2 text-left text-sm underline underline-offset-2"
                      onClick={() => {
                        const caso = document.getElementById(`seguimiento-${lead.id}`)
                        if (!(caso instanceof HTMLDetailsElement)) return
                        caso.open = true
                        caso.scrollIntoView({ block: 'start' })
                        caso.querySelector('summary')?.focus({ preventScroll: true })
                      }}>
                      <span className="font-medium">{tarea.titulo}</span>{' · '}{nombre(lead)}
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 text-sm text-fn-muted">No tenés tareas pendientes.</p>}
          </div>
        </div>
      ) : (
        <>
          <h2 className="font-serif text-xl font-semibold">Agenda de velatorios</h2>
          {listaAgenda(agendaProxima, 'No hay velatorios próximos.')}
        </>
      )}
      <h3 className="mt-5 font-serif text-lg font-semibold">Seguimiento de servicios</h3>
      <label className="mt-2 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={mostrarCerradas} onChange={(event) => setMostrarCerradas(event.target.checked)} />
        Mostrar solicitudes finalizadas
      </label>
      {visibles.map((lead) => (
        <details id={`seguimiento-${lead.id}`} className="mt-3 scroll-mt-4 border-t border-fn-line pt-2" key={lead.id}>
          <summary className="cursor-pointer">{nombre(lead)} · {estados[lead.estado]}</summary>
          <EditarSolicitud lead={lead} />
        </details>
      ))}
      {!visibles.length ? <p className="mt-2 text-sm text-fn-muted">No hay solicitudes para mostrar.</p> : null}
    </section>
  )
}
