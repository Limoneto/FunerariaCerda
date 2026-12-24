import { useRef, useState, type FormEvent } from 'react'
import { PanelShell } from '../components/PanelShell'
import { SeguimientoFamiliar } from '../components/SeguimientoSolicitud'
import { getClienteVista } from '../data/funerariaSelectors'
import { useGestion } from '../data/GestionContext'
import { SITE } from '../presentacion/site'

const formClass = 'mt-1 block w-full rounded-sm border border-fn-line bg-white p-2'
const nav = [{ to: '/', label: 'Inicio' }, { to: '/cliente', label: 'Familias' }]

export function ClientePortal() {
  const { state, dispatch, session } = useGestion()
  const { familiar, vinculos } = getClienteVista(state, session?.familiarCuil ?? '')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const requestId = useRef<string | null>(null)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    requestId.current ??= crypto.randomUUID()
    setSending(true)
    setSent(false)
    const accepted = await dispatch({
      type: 'ADD_LEAD_FAMILIAR',
      payload: {
        id: requestId.current,
        contactoNombre: String(data.get('contacto')),
        contactoTelefono: String(data.get('telefono')),
        fallecidoNombre: String(data.get('nombre')),
        fallecidoApellido: String(data.get('apellido')),
        fallecidoCuil: String(data.get('cuil')).replace(/[\s-]/g, ''),
        observaciones: String(data.get('observaciones')),
      },
    })
    setSending(false)
    if (accepted) {
      setSent(true)
      requestId.current = null
      form.reset()
    }
  }

  return (
    <PanelShell titulo="Portal familiar" nav={nav}>
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2">
        <section className="rounded-sm border border-fn-line bg-white/90 p-6">
          <h2 className="font-serif text-2xl font-semibold">Solicitud de asistencia</h2>
          {sent ? <p role="status" className="mt-3 text-green-800">Tu solicitud llegó al equipo de la funeraria.</p> : null}
          <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
            <label>Contacto familiar
              <input name="contacto" autoComplete="name" required maxLength={160} className={formClass} />
            </label>
            <label>Teléfono
              <input name="telefono" type="tel" autoComplete="tel" required maxLength={30} className={formClass} />
            </label>
            <label>Nombre del fallecido
              <input name="nombre" required maxLength={80} className={formClass} />
            </label>
            <label>Apellido del fallecido
              <input name="apellido" required maxLength={80} className={formClass} />
            </label>
            <label className="sm:col-span-2">CUIL del fallecido (opcional)
              <input name="cuil" inputMode="numeric" maxLength={16} className={formClass} />
            </label>
            <label className="sm:col-span-2">Observaciones
              <textarea name="observaciones" maxLength={2000} rows={3} className={formClass} />
            </label>
            <button disabled={sending} className="rounded-sm bg-fn-deep p-3 font-semibold text-fn-paper sm:col-span-2">
              {sending ? 'Enviando…' : 'Enviar solicitud'}
            </button>
          </form>
        </section>
        <div className="space-y-6">
          <section className="rounded-sm border border-fn-line bg-white/90 p-6">
            <h2 className="font-serif text-2xl font-semibold">Tus solicitudes</h2>
            {state.leadsFamiliares.length ? (
              <ul className="mt-4 space-y-3">
                {state.leadsFamiliares.map((lead) => (
                  <li key={lead.id}><SeguimientoFamiliar lead={lead} /></li>
                ))}
              </ul>
            ) : <p className="mt-3">Todavía no hay solicitudes registradas.</p>}
          </section>
          <section className="rounded-sm border border-fn-line bg-white/90 p-6">
            <h2 className="font-serif text-2xl font-semibold">Contactar a la funeraria</h2>
            <div className="mt-3 flex flex-wrap gap-3">
              <a className="rounded-sm bg-fn-deep px-4 py-2 font-semibold text-fn-paper" href={'tel:' + SITE.phoneTel}>Llamar</a>
              <a className="rounded-sm border border-fn-line px-4 py-2 font-semibold" href={SITE.whatsappChatUrl} target="_blank" rel="noreferrer">WhatsApp</a>
            </div>
          </section>
          <section className="rounded-sm border border-fn-line bg-white/90 p-6">
            <h2 className="font-serif text-2xl font-semibold">Personas vinculadas a tu cuenta</h2>
            {familiar ? <p className="mt-2">{familiar.nombre} {familiar.apellido}</p> : null}
            {vinculos.length ? (
              <ul className="mt-4 space-y-3">
                {vinculos.map(({ parentesco, fallecido, relacion, estadoCivil, muerte, causa }) => (
                  fallecido ? (
                    <li key={parentesco.fallecido} className="border-b border-fn-line pb-2">
                      <strong>{fallecido.nombre} {fallecido.apellido}</strong>
                      <p>{relacion?.detalle} · {estadoCivil?.detalle}</p>
                      <p>Nacimiento: {fallecido.fecha_nac}</p>
                      {muerte ? <p>Fallecimiento: {muerte.fecha_hora} · {muerte.ubicacion} · {causa?.detalle}</p> : null}
                    </li>
                  ) : null
                ))}
              </ul>
            ) : <p className="mt-3">No hay vínculos registrados.</p>}
          </section>
        </div>
      </div>
    </PanelShell>
  )
}
