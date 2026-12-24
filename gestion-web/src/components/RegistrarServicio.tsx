import { useRef, useState, type FormEvent } from 'react'
import { useGestion } from '../data/GestionContext'
import type { LineaPrestacion } from '../data/types'

const input = 'mt-1 block w-full rounded border border-fn-line bg-white px-3 py-2'

export function RegistrarServicio({ onAgregar }: { onAgregar?: (linea: LineaPrestacion) => void }) {
  const { state, dispatch } = useGestion()
  const [servicioId, setServicioId] = useState('')
  const [cantidad, setCantidad] = useState(1)
  const [cobertura, setCobertura] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const referencia = useRef<string | null>(null)
  const servicios = state.serviciosCatalogo.filter((item) => item.activo)
  const servicio = servicios.find((s) => String(s.id) === servicioId)

  async function registrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!servicio || guardando) return
    const linea = { servicioId: servicio.id, cantidad, cobertura: cobertura ? Number(cobertura) : undefined }
    setMensaje('')
    if (onAgregar) {
      onAgregar(linea)
    } else {
      referencia.current ??= crypto.randomUUID()
      setGuardando(true)
      const ok = await dispatch({ type: 'REGISTRAR_PRESTACION', payload: { ...linea, id: referencia.current } })
      setGuardando(false)
      if (!ok) return
      referencia.current = null
      setMensaje('Servicio registrado.')
    }
    setServicioId('')
    setCantidad(1)
    setCobertura('')
  }

  if (!servicios.length) {
    return onAgregar ? null : <p className="rounded border border-fn-line bg-white p-4 text-sm">Administración todavía no cargó servicios en el catálogo.</p>
  }

  return (
    <form onSubmit={registrar} className="space-y-3 rounded-lg border border-fn-line bg-white p-4 text-sm">
      {!onAgregar ? <h2 className="font-serif text-xl font-semibold">Registrar servicio prestado</h2> : null}
      <div className="grid gap-3 sm:grid-cols-[1.4fr_0.55fr_1fr]">
        <label>Servicio
          <select className={input} required value={servicioId} onChange={(e) => setServicioId(e.target.value)}>
            <option value="">Elegí un servicio</option>
            {servicios.map((s) => <option key={s.id} value={s.id}>{s.nombre} · ${s.precio.toLocaleString('es-AR')}</option>)}
          </select>
        </label>
        <label>Cantidad
          <input className={input} type="number" min={1} max={100} required value={cantidad}
            onChange={(e) => setCantidad(Number(e.target.value))} />
        </label>
        <label>Cobertura
          <select className={input} value={cobertura} onChange={(e) => setCobertura(e.target.value)}>
            <option value="">Sin cobertura cargada</option>
            {state.seguros.filter((s) => s.activo !== false).map((s) => <option key={s.cod} value={s.cod}>{s.nombre}</option>)}
          </select>
        </label>
      </div>
      <button disabled={guardando || !servicio} className="rounded bg-fn-deep px-4 py-2 font-semibold text-white disabled:opacity-50">
        {onAgregar ? 'Agregar al trámite' : 'Registrar servicio'}
      </button>
      {mensaje ? <p role="status">{mensaje}</p> : null}
    </form>
  )
}
