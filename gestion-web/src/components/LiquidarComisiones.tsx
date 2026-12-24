import { useRef, useState, type FormEvent } from 'react'
import { useGestion } from '../data/GestionContext'
import type { ComisionRegistro } from '../data/types'

const pesos = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' })

function keyOf(comision: ComisionRegistro) {
  return comision.referenciaTipo + ':' + comision.id
}

export function LiquidarComisiones() {
  const { dispatch, state } = useGestion()
  const [empleado, setEmpleado] = useState('')
  const [seleccion, setSeleccion] = useState(new Set<string>())
  const [referencia, setReferencia] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const envio = useRef<{ contenido: string; id: string } | null>(null)
  const pendientes = state.comisionesRegistro.filter((fila) =>
    fila.empleadoCuil === empleado && !fila.liquidadaIso
    && ['paquete', 'servicio'].includes(fila.referenciaTipo))
  const elegidas = pendientes.filter((fila) => seleccion.has(keyOf(fila)))
  const total = elegidas.reduce((acumulado, fila) => acumulado + Math.round(fila.comisionMonto * 100), 0) / 100

  async function liquidar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (ocupado || !elegidas.length || elegidas.length > 200) return
    if (!confirmando) {
      setConfirmando(true)
      return
    }
    setOcupado(true)
    setMensaje('')
    const operacion = {
      empleadoCuil: empleado,
      paquetes: elegidas.filter((fila) => fila.referenciaTipo === 'paquete').map((fila) => fila.id).sort(),
      servicios: elegidas.filter((fila) => fila.referenciaTipo === 'servicio').map((fila) => fila.id).sort(),
      referencia: referencia.trim(),
    }
    const contenido = JSON.stringify(operacion)
    if (envio.current?.contenido !== contenido) envio.current = { contenido, id: crypto.randomUUID() }
    if (await dispatch({ type: 'LIQUIDAR_COMISIONES', payload: { ...operacion, id: envio.current.id } })) {
      setSeleccion(new Set())
      setReferencia('')
      setConfirmando(false)
      envio.current = null
      setMensaje('Liquidación registrada por ' + pesos.format(total) + '.')
    }
    setOcupado(false)
  }

  return (
    <section className="rounded-sm border border-fn-line bg-white/90 p-5">
      <h2 className="font-serif text-xl font-semibold">Liquidación de comisiones</h2>
      <p className="mt-1 text-sm text-fn-muted">Registrá las comisiones que ya pagaste al empleado.</p>
      <form onSubmit={liquidar} className="mt-3 space-y-3">
        <label className="block text-sm">
          Personal
          <select value={empleado} disabled={ocupado} className="mt-1 block w-full rounded-sm border border-fn-line bg-white p-2"
            onChange={(event) => {
              setEmpleado(event.target.value)
              setSeleccion(new Set())
              setConfirmando(false)
              setMensaje('')
            }}>
            <option value="">Elegí una persona</option>
            {state.empleados.map((persona) => <option key={persona.cuil} value={persona.cuil}>{persona.nombre} {persona.apellido}</option>)}
          </select>
        </label>
        {empleado && pendientes.length === 0 ? <p className="text-sm text-fn-muted">No hay comisiones pendientes.</p> : null}
        {pendientes.length > 0 ? (
          <>
            <ul className="divide-y divide-fn-line">
              {pendientes.map((fila) => (
                <li key={keyOf(fila)} className="py-2 text-sm">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={seleccion.has(keyOf(fila))} disabled={ocupado}
                      onChange={(event) => {
                        const actualizada = new Set(seleccion)
                        if (event.target.checked) actualizada.add(keyOf(fila))
                        else actualizada.delete(keyOf(fila))
                        setSeleccion(actualizada)
                        setConfirmando(false)
                      }} />
                    <span>{fila.concepto}</span>
                    <strong className="ml-auto whitespace-nowrap">{pesos.format(fila.comisionMonto)}</strong>
                  </label>
                </li>
              ))}
            </ul>
            <label className="block text-sm">Referencia del pago (opcional)
              <input value={referencia} maxLength={120} disabled={ocupado}
                onChange={(event) => { setReferencia(event.target.value); setConfirmando(false) }}
                className="mt-1 block w-full rounded-sm border border-fn-line p-2" />
            </label>
            <p className="text-sm">{elegidas.length} seleccionadas · {pesos.format(total)}</p>
            {elegidas.length > 200 ? <p className="text-sm">Seleccioná hasta 200 comisiones por liquidación.</p> : null}
            {confirmando ? <p className="text-sm">Confirmá que ya abonaste el importe seleccionado.</p> : null}
            <button type="submit" disabled={ocupado || !elegidas.length || elegidas.length > 200}
              className="rounded-sm bg-fn-deep px-3 py-2 font-semibold text-fn-paper disabled:opacity-60">
              {confirmando ? 'Confirmar liquidación' : 'Registrar liquidación'}
            </button>
          </>
        ) : null}
        {mensaje ? <p role="status" className="text-sm">{mensaje}</p> : null}
      </form>
    </section>
  )
}
