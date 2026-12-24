import { useState, type FormEvent } from 'react'
import { useGestion } from '../data/GestionContext'
import type { InsumoServicio, ServicioCatalogo } from '../data/types'

const input = 'mt-1 block w-full rounded border border-fn-line bg-white px-3 py-2'
const button = 'rounded border border-fn-line bg-white px-3 py-2 font-medium hover:bg-fn-cream'

export function AvisosGestion() {
  const { state, dispatch } = useGestion()
  const { items, sinLeer } = state.avisosDueno

  return (
    <section className="rounded-lg border border-fn-line bg-white p-5" aria-labelledby="avisos-titulo">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="avisos-titulo" className="font-serif text-2xl font-semibold">Notificaciones</h2>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span role="status">{sinLeer} sin leer</span>
          {sinLeer > 0 ? (
            <button type="button" className={button} onClick={() => void dispatch({ type: 'LEER_AVISOS', payload: {} })}>
              Marcar todas como leídas
            </button>
          ) : null}
        </div>
      </div>
      {items.length ? (
        <ul className="mt-4 max-h-72 overflow-y-auto divide-y divide-fn-line">
          {items.map((aviso) => (
            <li key={aviso.id} className="flex flex-wrap items-start justify-between gap-3 px-2 py-3 text-sm">
              <div>
                <p className={aviso.leido ? 'text-fn-muted' : 'font-semibold text-fn-deep'}>{aviso.titulo}</p>
                <p>{aviso.detalle}</p>
                <time dateTime={aviso.fechaIso} className="text-xs text-fn-muted">
                  {new Date(aviso.fechaIso).toLocaleString('es-AR')}
                </time>
              </div>
              {!aviso.leido ? (
                <button type="button" className="font-medium underline" onClick={() => void dispatch({ type: 'LEER_AVISO', payload: { id: aviso.id } })}>
                  Marcar como leído
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : <p className="mt-3 text-sm text-fn-muted">Todavía no hay avisos.</p>}
    </section>
  )
}

type ServicioForm = Omit<ServicioCatalogo, 'id' | 'insumos' | 'costo'> & {
  id?: number
  costo: number
  insumos: InsumoServicio[]
}

const blank: ServicioForm = { nombre: '', descripcion: '', precio: 0, costo: 0, activo: true, insumos: [] }

export function CatalogoServicios() {
  const { state, dispatch } = useGestion()
  const [draft, setDraft] = useState(blank)
  const [pendiente, setPendiente] = useState(false)
  const [articulo, setArticulo] = useState('')
  const [cantidad, setCantidad] = useState(1)
  const disponibles = state.stockArticulos.filter((a) => !draft.insumos.some((insumo) => insumo.articuloId === a.id))

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setPendiente(true)
    const ok = await dispatch({ type: 'GUARDAR_SERVICIO', payload: draft })
    setPendiente(false)
    if (ok) setDraft(blank)
  }

  return (
    <section className="rounded-lg border border-fn-line bg-white p-5" aria-labelledby="catalogo-titulo">
      <h2 id="catalogo-titulo" className="font-serif text-2xl font-semibold">Servicios sociales y funerarios</h2>
      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div>
          {state.serviciosCatalogo.length ? (
            <ul className="divide-y divide-fn-line">
              {state.serviciosCatalogo.map((servicio) => (
                <li key={servicio.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-semibold">{servicio.nombre}</p>
                    <p className="text-fn-muted">
                      ${servicio.precio.toLocaleString('es-AR')} · {servicio.activo ? 'Activo' : 'Pausado'}
                    </p>
                  </div>
                  <button type="button" className={button} onClick={() => {
                    setDraft({ ...servicio, costo: servicio.costo ?? 0, insumos: servicio.insumos ?? [] })
                    setArticulo('')
                    setCantidad(1)
                  }}>
                    Editar
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-fn-muted">Todavía no hay servicios cargados.</p>}
        </div>
        <form onSubmit={guardar} className="space-y-3 rounded-lg border border-fn-line bg-fn-cream/60 p-4 text-sm">
          <h3 className="font-semibold">{draft.id ? 'Editar servicio' : 'Nuevo servicio'}</h3>
          <label className="block">Nombre del servicio
            <input className={input} required maxLength={100} value={draft.nombre}
              onChange={(e) => setDraft({ ...draft, nombre: e.target.value })} />
          </label>
          <label className="block">Descripción
            <input className={input} maxLength={500} value={draft.descripcion}
              onChange={(e) => setDraft({ ...draft, descripcion: e.target.value })} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>Precio de venta
              <input className={input} type="number" required min={0} max={99999999.99} step="0.01" value={draft.precio}
                onChange={(e) => setDraft({ ...draft, precio: Number(e.target.value) })} />
            </label>
            <label>Costo de referencia
              <input className={input} type="number" required min={0} max={999999.99} step="0.01" value={draft.costo}
                onChange={(e) => setDraft({ ...draft, costo: Number(e.target.value) })} />
            </label>
          </div>
          <fieldset className="space-y-2 border-t border-fn-line pt-3">
            <legend className="font-medium">Insumos por unidad de servicio</legend>
            {draft.insumos.length ? (
              <ul className="space-y-1">
                {draft.insumos.map((item) => (
                  <li key={item.articuloId} className="flex items-center justify-between gap-2">
                    <span>{item.cantidad} × {state.stockArticulos.find((a) => a.id === item.articuloId)?.nombre ?? item.articuloId}</span>
                    <button type="button" className="underline" onClick={() => setDraft({
                      ...draft, insumos: draft.insumos.filter((row) => row.articuloId !== item.articuloId),
                    })}>Quitar</button>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="flex flex-wrap items-end gap-2">
              <label className="flex-1">Artículo
                <select className={input} value={articulo} onChange={(e) => setArticulo(e.target.value)}>
                  <option value="">Elegí un artículo</option>
                  {disponibles.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
                </select>
              </label>
              <label className="w-24">Unidades
                <input className={input} type="number" min={1} max={100000} value={cantidad}
                  onChange={(e) => setCantidad(Number(e.target.value))} />
              </label>
              <button type="button" className={button} disabled={!articulo || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > 100000}
                onClick={() => {
                  setDraft({ ...draft, insumos: [...draft.insumos, { articuloId: articulo, cantidad }] })
                  setArticulo('')
                  setCantidad(1)
                }}>
                Agregar insumo
              </button>
            </div>
          </fieldset>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={draft.activo} onChange={(e) => setDraft({ ...draft, activo: e.target.checked })} />
            Disponible para el personal
          </label>
          <div className="flex gap-3">
            <button disabled={pendiente} className="rounded bg-fn-deep px-4 py-2 font-semibold text-white">Guardar servicio</button>
            {draft.id ? <button type="button" className={button} onClick={() => setDraft(blank)}>Nuevo</button> : null}
          </div>
        </form>
      </div>
    </section>
  )
}
