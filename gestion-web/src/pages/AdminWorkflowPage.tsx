import { useMemo, useState } from 'react'
import { AvisosGestion, CatalogoServicios } from '../components/ServiciosGestion'
import { LiquidarComisiones } from '../components/LiquidarComisiones'
import { SeguimientoOperativo } from '../components/SeguimientoSolicitud'
import { PanelShell } from '../components/PanelShell'
import { fotoUrl, useGestion } from '../data/GestionContext'
import { parseLegacyImport } from '../lib/legacyImport'
import {
  ANUNCIO_VARIABLES_DICCIONARIO,
  DEFAULT_ANUNCIO_TEMPLATE,
  getAnuncioTemplateConfig,
  renderAnuncioHtml,
  setAnuncioTemplateConfig,
} from '../lib/anuncioHtml'
import { buildLeadPostText } from '../lib/socialPublishing'

const nav = [{ to: '/admin', label: 'Administración' }]

function money(n: number) {
  return `$${n.toLocaleString('es-AR')}`
}

function abrirSeccion(id: string) {
  const seccion = document.getElementById(id)
  if (!seccion) return
  if (seccion instanceof HTMLDetailsElement) seccion.open = true
  seccion.scrollIntoView({ block: 'start' })
  const enfocar = seccion.querySelector<HTMLElement>('summary, h2')
  enfocar?.focus({ preventScroll: true })
}

function csvCell(v: string | number): string {
  const raw = String(v ?? '')
  const s = typeof v === 'string' && /^[\s]*[=+\-@]/.test(raw) ? "'" + raw : raw
  if (s.includes(',') || s.includes('"') || s.includes('\n')) return `"${s.replaceAll('"', '""')}"`
  return s
}

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const csv = [headers.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function AdminWorkflowPage() {
  const { state, dispatch, session } = useGestion()
  const movimientos = state.movimientosStock ?? []
  const [form, setForm] = useState({
    id: '',
    nombre: '',
    nivel: 'estandar' as 'economico' | 'estandar' | 'premium',
    precioLista: 0,
    costoInsumosBase: 0,
    costoServiciosBase: 0,
    comisionPorcentajeBase: 0,
  })
  const [seguroForm, setSeguroForm] = useState({
    cod: '',
    nombre: '',
    cobertura: '',
    precioLista: 0,
    activo: true,
  })
  const [stockForm, setStockForm] = useState({
    id: '',
    sku: '',
    nombre: '',
    unidad: 'unidad',
    cantidad: 0,
    cantidadAnterior: undefined as number | undefined,
    stockMinimo: 0,
    precioUnitarioLista: 0,
    proveedorPreferidoNombre: '',
  })
  const [empleadoForm, setEmpleadoForm] = useState({
    cuil: '',
    nombre: '',
    apellido: '',
    comisionPorcentajeDefault: 0,
    activo: true,
  })
  const [rawImport, setRawImport] = useState('')
  const [importResult, setImportResult] = useState<{ rows: ReturnType<typeof parseLegacyImport>['rows']; rejected: number } | null>(null)
  const [anuncioConfig, setAnuncioConfig] = useState(() => getAnuncioTemplateConfig())
  const [templateSaved, setTemplateSaved] = useState<string | null>(null)
  const [reportFrom, setReportFrom] = useState('')
  const [reportTo, setReportTo] = useState('')
  const [reportEmpleado, setReportEmpleado] = useState('todos')
  const [reportEstado, setReportEstado] = useState<'todos' | 'nuevo' | 'en_tramite' | 'cerrado'>('todos')
  const [soloSinAsignar, setSoloSinAsignar] = useState(false)
  const [soloStockBajo, setSoloStockBajo] = useState(false)
  const sinAsignar = state.leadsFamiliares.filter((solicitud) => solicitud.estado === 'nuevo' && !solicitud.asignadoEmpleadoCuil)
  const articulosBajos = state.stockArticulos.filter((articulo) => articulo.cantidad <= articulo.stockMinimo)
  const comisionesPendientes = state.comisionesRegistro.filter((fila) =>
    !fila.liquidadaIso && (fila.referenciaTipo === 'paquete' || fila.referenciaTipo === 'servicio'),
  )
  const solicitudesVisibles = soloSinAsignar ? sinAsignar : state.leadsFamiliares
  const stockVisible = soloStockBajo ? articulosBajos : state.stockArticulos

  const stats = useMemo(() => {
    const totalLeads = state.leadsFamiliares.length
    const pendientes = state.leadsFamiliares.filter((l) => l.estado !== 'cerrado').length
    const cerradas = state.leadsFamiliares.filter((l) => l.estado === 'cerrado').length
    const comisionTotal = state.comisionesRegistro.reduce((a, c) => a + c.comisionMonto, 0)
    const ventaTotal = state.comisionesRegistro.reduce((a, c) => a + c.ventaMonto, 0)
    const segurosActivos = state.seguros.filter((s) => s.activo !== false).length
    return { totalLeads, pendientes, cerradas, comisionTotal, ventaTotal, segurosActivos }
  }, [state.leadsFamiliares, state.comisionesRegistro, state.seguros])

  const importStats = useMemo(() => {
    if (!importResult || importResult.rows.length === 0) return null
    const rows = importResult.rows
    const count = rows.length
    const precioProm = rows.reduce((a, r) => a + r.precioLista, 0) / count
    const costoProm = rows.reduce((a, r) => a + r.costoInsumosBase + r.costoServiciosBase, 0) / count
    const comisionProm = rows.reduce((a, r) => a + r.comisionPorcentajeBase, 0) / count
    const byNivel = rows.reduce<Record<string, number>>((acc, r) => {
      acc[r.nivel] = (acc[r.nivel] ?? 0) + 1
      return acc
    }, {})
    return { count, precioProm, costoProm, comisionProm, byNivel }
  }, [importResult])

  const reportePorEmpleado = useMemo(() => {
    return state.empleados.map((e) => {
      const movs = state.comisionesRegistro.filter((c) => c.empleadoCuil === e.cuil)
      const totalVentas = movs.reduce((a, c) => a + c.ventaMonto, 0)
      const totalComision = movs.reduce((a, c) => a + c.comisionMonto, 0)
      const tramites = state.leadsFamiliares.filter(
        (l) => l.asignadoEmpleadoCuil === e.cuil && l.estado === 'cerrado',
      ).length
      return { empleado: e, totalVentas, totalComision, tramites, movs: movs.length }
    })
  }, [state.empleados, state.comisionesRegistro, state.leadsFamiliares])

  const informeEmpresarial = useMemo(() => {
    const ventas = state.comisionesRegistro.reduce((a, c) => a + c.ventaMonto, 0)
    const comisiones = state.comisionesRegistro.reduce((a, c) => a + c.comisionMonto, 0)
    const costos = state.leadsFamiliares
      .filter((l) => l.estado === 'cerrado')
      .reduce((a, l) => a + (l.costoInsumosFinal ?? 0) + (l.costoServiciosFinal ?? 0), 0)
    const costosDirectos = state.comisionesRegistro.filter((c) => c.referenciaTipo === 'servicio' && !c.solicitudId)
      .reduce((a, c) => a + (c.costoMonto ?? 0), 0)
    const costosTotales = costos + costosDirectos
    const margenBruto = ventas - costosTotales - comisiones
    return { ventas, costos: costosTotales, comisiones, margenBruto }
  }, [state.comisionesRegistro, state.leadsFamiliares])

  const anuncioPreview = useMemo(
    () =>
      renderAnuncioHtml({
        nombre: 'María',
        apellido: 'Pérez',
        fecha: new Date().toLocaleDateString('es-AR'),
        contacto: '297 425-3797',
      }, anuncioConfig.html),
    [anuncioConfig.html],
  )

  const closedLeads = useMemo(
    () => state.leadsFamiliares.filter((l) => l.estado === 'cerrado'),
    [state.leadsFamiliares],
  )

  const reportLeads = useMemo(() => {
    const fromTs = reportFrom ? new Date(reportFrom).getTime() : null
    const toTs = reportTo ? new Date(`${reportTo}T23:59:59`).getTime() : null
    return state.leadsFamiliares.filter((l) => {
      const ts = new Date(l.fechaIso).getTime()
      if (fromTs && ts < fromTs) return false
      if (toTs && ts > toTs) return false
      if (reportEstado !== 'todos' && l.estado !== reportEstado) return false
      if (reportEmpleado !== 'todos' && l.asignadoEmpleadoCuil !== reportEmpleado) return false
      return true
    })
  }, [state.leadsFamiliares, reportFrom, reportTo, reportEstado, reportEmpleado])

  const reportComisiones = useMemo(() => {
    const fromTs = reportFrom ? new Date(reportFrom).getTime() : null
    const toTs = reportTo ? new Date(`${reportTo}T23:59:59`).getTime() : null
    return state.comisionesRegistro.filter((c) => {
      const ts = new Date(c.fechaIso).getTime()
      if (fromTs && ts < fromTs) return false
      if (toTs && ts > toTs) return false
      if (reportEmpleado !== 'todos' && c.empleadoCuil !== reportEmpleado) return false
      return true
    })
  }, [state.comisionesRegistro, reportFrom, reportTo, reportEmpleado])

  const reportKPIs = useMemo(() => {
    const totalLeads = reportLeads.length
    const cerradas = reportLeads.filter((l) => l.estado === 'cerrado').length
    const pendientes = reportLeads.filter((l) => l.estado !== 'cerrado').length
    const ventas = reportComisiones.reduce((a, c) => a + c.ventaMonto, 0)
    const comisiones = reportComisiones.reduce((a, c) => a + c.comisionMonto, 0)
    const costos = reportLeads
      .filter((l) => l.estado === 'cerrado')
      .reduce((a, l) => a + (l.costoInsumosFinal ?? 0) + (l.costoServiciosFinal ?? 0), 0)
    const costoDirecto = reportComisiones.filter((c) => c.referenciaTipo === 'servicio' && !c.solicitudId)
      .reduce((a, c) => a + (c.costoMonto ?? 0), 0)
    const costosTotales = costos + costoDirecto
    return { totalLeads, cerradas, pendientes, ventas, comisiones, costos: costosTotales, margen: ventas - costosTotales - comisiones }
  }, [reportLeads, reportComisiones])

  const causesTop = useMemo(() => {
    const fromTs = reportFrom ? new Date(reportFrom).getTime() : null
    const toTs = reportTo ? new Date(`${reportTo}T23:59:59`).getTime() : null
    const counts = new Map<number, number>()
    for (const m of state.muertes) {
      const ts = new Date(m.fecha_hora).getTime()
      if (fromTs && ts < fromTs) continue
      if (toTs && ts > toTs) continue
      counts.set(m.codCausaMuerte, (counts.get(m.codCausaMuerte) ?? 0) + 1)
    }
    return Array.from(counts.entries())
      .map(([cod, count]) => ({
        cod,
        count,
        detalle: state.causasMuertes.find((c) => c.codCausaMuerte === cod)?.detalle ?? `Causa ${cod}`,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
  }, [state.muertes, state.causasMuertes, reportFrom, reportTo])

  const reportFallecidos = useMemo(() => {
    const fromTs = reportFrom ? new Date(reportFrom).getTime() : null
    const toTs = reportTo ? new Date(`${reportTo}T23:59:59`).getTime() : null
    return state.muertes
      .filter((m) => {
        const ts = new Date(m.fecha_hora).getTime()
        if (fromTs && ts < fromTs) return false
        if (toTs && ts > toTs) return false
        if (reportEmpleado !== 'todos' && m.registradoPorCuil !== reportEmpleado) return false
        return true
      })
      .map((m) => {
        const f = state.fallecidos.find((x) => x.cuil === m.CUIL)
        const causa = state.causasMuertes.find((c) => c.codCausaMuerte === m.codCausaMuerte)?.detalle ?? '—'
        const seguro = f
          ? state.seguros.find((s) => s.cod === f.cod_seguro)?.nombre ?? '—'
          : '—'
        const edad =
          f && f.fecha_nac
            ? Math.max(
                0,
                new Date(m.fecha_hora).getFullYear() - new Date(f.fecha_nac).getFullYear(),
              )
            : null
        const empleadoNombre =
          m.registradoPorCuil
            ? state.empleados.find((e) => e.cuil === m.registradoPorCuil)
            : null
        return {
          cuil: m.CUIL,
          nombre: f ? `${f.nombre} ${f.apellido}` : `CUIL ${m.CUIL}`,
          fecha: m.fecha_hora,
          causa,
          seguro,
          ubicacion: m.ubicacion,
          edad,
          registradoPor:
            empleadoNombre ? `${empleadoNombre.nombre} ${empleadoNombre.apellido}` : m.registradoPorCuil ?? '—',
        }
      })
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
  }, [
    state.muertes,
    state.fallecidos,
    state.causasMuertes,
    state.seguros,
    state.empleados,
    reportFrom,
    reportTo,
    reportEmpleado,
  ])

  const dataScienceRows = useMemo(() => {
    return reportFallecidos.map((r) => {
      const lead = state.leadsFamiliares.find((l) => l.fallecidoCuil === r.cuil)
      const muerte = state.muertes.find((m) => m.CUIL === r.cuil)
      const causaCod = muerte?.codCausaMuerte ?? null
      const empleado = state.empleados.find((e) => e.cuil === muerte?.registradoPorCuil)
      const costoTotal = (lead?.costoInsumosFinal ?? 0) + (lead?.costoServiciosFinal ?? 0)
      const venta = lead?.paqueteId
        ? state.paquetesFunerarios.find((p) => p.id === lead.paqueteId)?.precioLista ?? 0
        : 0
      return {
        cuil_fallecido: r.cuil,
        fecha_evento: r.fecha,
        mes: new Date(r.fecha).getMonth() + 1,
        anio: new Date(r.fecha).getFullYear(),
        edad: r.edad ?? 0,
        causa_cod: causaCod ?? 0,
        causa_detalle: r.causa,
        seguro: r.seguro,
        ubicacion: r.ubicacion,
        registrado_por_cuil: muerte?.registradoPorCuil ?? '',
        registrado_por_nombre: r.registradoPor,
        comision_personal_pct: empleado?.comisionPorcentajeDefault ?? 0,
        lead_estado: lead?.estado ?? '',
        lead_sospecha_broma: lead?.sospechaBroma ? 1 : 0,
        tiene_foto: lead?.tieneFoto ? 1 : 0,
        costo_total: costoTotal,
        venta_total: venta,
        margen_bruto: venta - costoTotal,
      }
    })
  }, [reportFallecidos, state.leadsFamiliares, state.muertes, state.paquetesFunerarios, state.empleados])

  return (
    <PanelShell
      titulo="Administración"
      nav={nav}
    >
      <section aria-labelledby="pendientes-operativos" className="mb-6">
        <h2 id="pendientes-operativos" className="mb-3 font-serif text-xl font-semibold text-fn-deep">Pendientes operativos</h2>
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {[
            { titulo: 'Solicitudes sin asignar', cantidad: sinAsignar.length, destino: 'solicitudes-admin', filtrar: () => setSoloSinAsignar(true) },
            { titulo: 'Stock bajo', cantidad: articulosBajos.length, destino: 'stock-admin', filtrar: () => setSoloStockBajo(true) },
            { titulo: 'Comisiones pendientes', cantidad: comisionesPendientes.length, destino: 'liquidacion-admin' },
          ].map(({ titulo, cantidad, destino, filtrar }) => (
            <button key={destino} type="button" aria-controls={destino}
              onClick={() => { filtrar?.(); abrirSeccion(destino) }}
              className="flex min-w-0 flex-col justify-between gap-2 rounded-lg border border-fn-line bg-white p-2.5 text-left text-fn-deep hover:border-fn-gold-muted hover:bg-fn-cream/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fn-gold-muted sm:p-4">
              <span className="break-words text-xs font-semibold sm:text-sm">{titulo}</span>
              <span className="font-serif text-2xl font-semibold tabular-nums sm:text-3xl">{cantidad}</span>
            </button>
          ))}
        </div>
      </section>
      {session?.esAdminDjango ? <p className="mb-4 text-sm">
        <a href="/admin/Servicio/orden/" className="font-semibold underline">Órdenes y cuotas</a>
        {' · '}
        <a href="/admin/Gestion/cuentafamiliar/" className="font-semibold underline">Cuentas familiares</a>
      </p> : null}
      <div className="mb-6 grid gap-4">
        <AvisosGestion />
        <CatalogoServicios />
        <details id="liquidacion-admin" className="scroll-mt-4 rounded-sm border border-fn-line bg-white/90 p-5">
          <summary className="cursor-pointer font-serif text-xl font-semibold">Liquidar comisiones</summary>
          <div className="mt-3"><LiquidarComisiones /></div>
        </details>
        <details className="rounded-sm border border-fn-line bg-white/90 p-5">
          <summary className="cursor-pointer font-serif text-xl font-semibold">Agenda y seguimiento de servicios</summary>
          <div className="mt-3"><SeguimientoOperativo /></div>
        </details>
        <details className="rounded-sm border border-fn-line bg-white/90 p-5">
          <summary className="cursor-pointer font-serif text-xl font-semibold">Historial de stock</summary>
          <p className="mt-2 text-sm text-fn-muted">Últimos 200 movimientos registrados.</p>
          {movimientos.length ? (
            <>
              <a href="/api/gestion/articulos/movimientos.csv" download
                className="my-3 inline-block rounded-sm border border-fn-line px-4 py-2 text-sm">Exportar movimientos CSV</a>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead><tr><th scope="col">Fecha</th><th scope="col">Artículo</th><th scope="col">Anterior</th><th scope="col">Posterior</th></tr></thead>
                  <tbody>
                    {movimientos.map((mov) => (
                      <tr key={mov.id} className="border-t border-fn-line">
                        <td className="py-2 pr-3">{new Date(mov.fechaIso).toLocaleString('es-AR')}</td><td className="pr-3">{mov.articulo}</td>
                        <td>{mov.anterior}</td><td>{mov.posterior}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : <p className="mt-2 text-sm">No hay movimientos registrados.</p>}
        </details>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-sm border border-fn-line bg-white/90 p-5 shadow-sm lg:col-span-2">
          <h2 className="font-serif text-xl font-semibold text-fn-deep">Estadísticas operativas</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3">
              <p className="text-xs uppercase tracking-[0.12em] text-fn-muted">Solicitudes totales</p>
              <p className="mt-1 text-2xl font-semibold text-fn-deep">{stats.totalLeads}</p>
            </div>
            <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3">
              <p className="text-xs uppercase tracking-[0.12em] text-fn-muted">Pendientes</p>
              <p className="mt-1 text-2xl font-semibold text-fn-deep">{stats.pendientes}</p>
            </div>
            <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3">
              <p className="text-xs uppercase tracking-[0.12em] text-fn-muted">Cerradas</p>
              <p className="mt-1 text-2xl font-semibold text-fn-deep">{stats.cerradas}</p>
            </div>
            <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3">
              <p className="text-xs uppercase tracking-[0.12em] text-fn-muted">Venta registrada</p>
              <p className="mt-1 text-lg font-semibold text-fn-deep">{money(stats.ventaTotal)}</p>
            </div>
            <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3">
              <p className="text-xs uppercase tracking-[0.12em] text-fn-muted">Comisiones</p>
              <p className="mt-1 text-lg font-semibold text-fn-deep">{money(stats.comisionTotal)}</p>
            </div>
            <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3">
              <p className="text-xs uppercase tracking-[0.12em] text-fn-muted">Seguros activos</p>
              <p className="mt-1 text-2xl font-semibold text-fn-deep">{stats.segurosActivos}</p>
            </div>
          </div>
        </section>

        <section className="rounded-sm border border-fn-line bg-white/90 p-5 shadow-sm lg:col-span-2">
          <h2 className="font-serif text-xl font-semibold text-fn-deep">Informes dinámicos</h2>
          <p className="mt-2 text-sm text-fn-muted">
            Filtrá por fechas, estado y empleado. Los indicadores se recalculan en tiempo real.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            <label className="text-xs font-medium text-fn-muted">
              Desde
              <input
                type="date"
                value={reportFrom}
                onChange={(e) => setReportFrom(e.target.value)}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Hasta
              <input
                type="date"
                value={reportTo}
                onChange={(e) => setReportTo(e.target.value)}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Empleado
              <select
                value={reportEmpleado}
                onChange={(e) => setReportEmpleado(e.target.value)}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              >
                <option value="todos">Todos</option>
                {state.empleados.map((e) => (
                  <option key={e.cuil} value={e.cuil}>
                    {e.nombre} {e.apellido}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Estado lead
              <select
                value={reportEstado}
                onChange={(e) => setReportEstado(e.target.value as typeof reportEstado)}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              >
                <option value="todos">Todos</option>
                <option value="nuevo">Nuevo</option>
                <option value="en_tramite">En trámite</option>
                <option value="cerrado">Cerrado</option>
              </select>
            </label>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3 text-sm">
              <p className="text-fn-muted">Leads</p>
              <p className="font-semibold text-fn-deep">{reportKPIs.totalLeads}</p>
            </div>
            <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3 text-sm">
              <p className="text-fn-muted">Ventas</p>
              <p className="font-semibold text-fn-deep">{money(reportKPIs.ventas)}</p>
            </div>
            <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3 text-sm">
              <p className="text-fn-muted">Comisiones</p>
              <p className="font-semibold text-fn-deep">{money(reportKPIs.comisiones)}</p>
            </div>
            <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3 text-sm">
              <p className="text-fn-muted">Margen</p>
              <p className="font-semibold text-fn-deep">{money(reportKPIs.margen)}</p>
            </div>
          </div>
          <div className="mt-4 rounded-sm border border-fn-line bg-fn-cream/65 p-3">
            <p className="text-xs uppercase tracking-[0.1em] text-fn-muted">Top causas (periodo)</p>
            <ul className="mt-2 space-y-1 text-sm">
              {causesTop.map((c) => (
                <li key={c.cod} className="flex justify-between">
                  <span>{c.detalle}</span>
                  <strong>{c.count}</strong>
                </li>
              ))}
              {causesTop.length === 0 ? <li className="text-fn-muted">Sin datos en el rango.</li> : null}
            </ul>
          </div>
          <div className="mt-4 rounded-sm border border-fn-line bg-white p-3">
            <p className="mb-2 text-xs uppercase tracking-[0.1em] text-fn-muted">
              Informe por fallecidos ({reportFallecidos.length})
            </p>
            <div className="overflow-auto">
              <table className="min-w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-fn-line text-left">
                    <th className="px-2 py-1.5">Fecha</th>
                    <th className="px-2 py-1.5">Fallecido</th>
                    <th className="px-2 py-1.5">Edad</th>
                    <th className="px-2 py-1.5">Causa</th>
                    <th className="px-2 py-1.5">Seguro</th>
                    <th className="px-2 py-1.5">Registrado por</th>
                  </tr>
                </thead>
                <tbody>
                  {reportFallecidos.slice(0, 30).map((r) => (
                    <tr key={`${r.cuil}-${r.fecha}`} className="border-b border-fn-line/60">
                      <td className="px-2 py-1.5">{new Date(r.fecha).toLocaleDateString('es-AR')}</td>
                      <td className="px-2 py-1.5">{r.nombre}</td>
                      <td className="px-2 py-1.5">{r.edad ?? '—'}</td>
                      <td className="px-2 py-1.5">{r.causa}</td>
                      <td className="px-2 py-1.5">{r.seguro}</td>
                      <td className="px-2 py-1.5">{r.registradoPor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="mt-4 rounded-sm border border-fn-line bg-fn-cream/65 p-3">
            <p className="text-xs uppercase tracking-[0.1em] text-fn-muted">
              Dataset ciencia de datos ({dataScienceRows.length} filas)
            </p>
            <p className="mt-1 text-xs text-fn-muted">
              Variables incluidas: edad, mes/año, causa, seguro, estado lead, sospecha broma, foto, costos, venta y margen.
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-sm border border-fn-line px-4 py-2 text-sm hover:bg-fn-line/30"
              onClick={() =>
                downloadCsv(
                  'reporte-leads.csv',
                  ['id', 'fecha', 'estado', 'fallecido', 'empleado', 'contacto'],
                  reportLeads.map((l) => [
                    l.id,
                    l.fechaIso,
                    l.estado,
                    `${l.fallecidoNombre} ${l.fallecidoApellido}`,
                    l.asignadoEmpleadoCuil ?? '',
                    `${l.contactoNombre} ${l.contactoTelefono}`,
                  ]),
                )
              }
            >
              Exportar leads CSV
            </button>
            <button
              type="button"
              className="rounded-sm border border-fn-line px-4 py-2 text-sm hover:bg-fn-line/30"
              onClick={() =>
                downloadCsv(
                  'reporte-comisiones.csv',
                  ['id', 'fecha', 'empleado', 'venta', 'porcentaje', 'comision', 'estado_liquidación', 'fecha_liquidación', 'id_liquidación', 'referencia_pago'],
                  reportComisiones.map((c) => [
                    c.id,
                    c.fechaIso,
                    c.empleadoCuil,
                    c.ventaMonto,
                    c.comisionPorcentaje,
                    c.comisionMonto,
                    c.liquidadaIso ? 'liquidada' : 'pendiente',
                    c.liquidadaIso ?? '',
                    c.liquidacionId ?? '',
                    c.liquidacionReferencia ?? '',
                  ]),
                )
              }
            >
              Exportar comisiones CSV
            </button>
            <button
              type="button"
              className="rounded-sm border border-fn-line px-4 py-2 text-sm hover:bg-fn-line/30"
              onClick={() =>
                downloadCsv(
                  'reporte-fallecidos.csv',
                  ['fecha', 'cuil', 'fallecido', 'edad', 'causa', 'seguro', 'ubicacion', 'registrado_por'],
                  reportFallecidos.map((r) => [
                    r.fecha,
                    r.cuil,
                    r.nombre,
                    r.edad ?? '',
                    r.causa,
                    r.seguro,
                    r.ubicacion,
                    r.registradoPor,
                  ]),
                )
              }
            >
              Exportar fallecidos CSV
            </button>
            <button
              type="button"
              className="rounded-sm border border-fn-line px-4 py-2 text-sm hover:bg-fn-line/30"
              onClick={() =>
                downloadCsv(
                  'dataset-ciencia-datos.csv',
                  [
                    'cuil_fallecido',
                    'fecha_evento',
                    'mes',
                    'anio',
                    'edad',
                    'causa_cod',
                    'causa_detalle',
                    'seguro',
                    'ubicacion',
                    'registrado_por_cuil',
                    'registrado_por_nombre',
                    'comision_personal_pct',
                    'lead_estado',
                    'lead_sospecha_broma',
                    'tiene_foto',
                    'costo_total',
                    'venta_total',
                    'margen_bruto',
                  ],
                  dataScienceRows.map((r) => [
                    r.cuil_fallecido,
                    r.fecha_evento,
                    r.mes,
                    r.anio,
                    r.edad,
                    r.causa_cod,
                    r.causa_detalle,
                    r.seguro,
                    r.ubicacion,
                    r.registrado_por_cuil,
                    r.registrado_por_nombre,
                    r.comision_personal_pct,
                    r.lead_estado,
                    r.lead_sospecha_broma,
                    r.tiene_foto,
                    r.costo_total,
                    r.venta_total,
                    r.margen_bruto,
                  ]),
                )
              }
            >
              Exportar dataset CSV
            </button>
            <button
              type="button"
              className="rounded-sm border border-fn-line px-4 py-2 text-sm hover:bg-fn-line/30"
              onClick={() => {
                const blob = new Blob([JSON.stringify(dataScienceRows, null, 2)], {
                  type: 'application/json;charset=utf-8;',
                })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = 'dataset-ciencia-datos.json'
                a.click()
                URL.revokeObjectURL(url)
              }}
            >
              Exportar dataset JSON
            </button>
          </div>
        </section>

        <section className="rounded-sm border border-fn-line bg-white/90 p-5 shadow-sm lg:col-span-2">
          <h2 className="font-serif text-xl font-semibold text-fn-deep">Informe empresarial</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3">
              <p className="text-xs uppercase tracking-[0.12em] text-fn-muted">Ventas</p>
              <p className="mt-1 text-lg font-semibold text-fn-deep">{money(informeEmpresarial.ventas)}</p>
            </div>
            <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3">
              <p className="text-xs uppercase tracking-[0.12em] text-fn-muted">Costos</p>
              <p className="mt-1 text-lg font-semibold text-fn-deep">{money(informeEmpresarial.costos)}</p>
            </div>
            <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3">
              <p className="text-xs uppercase tracking-[0.12em] text-fn-muted">Comisiones</p>
              <p className="mt-1 text-lg font-semibold text-fn-deep">{money(informeEmpresarial.comisiones)}</p>
            </div>
            <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3">
              <p className="text-xs uppercase tracking-[0.12em] text-fn-muted">Margen bruto</p>
              <p className="mt-1 text-lg font-semibold text-fn-deep">{money(informeEmpresarial.margenBruto)}</p>
            </div>
          </div>
        </section>

        <section className="rounded-sm border border-fn-line bg-white/90 p-5 shadow-sm lg:col-span-2">
          <h2 className="font-serif text-xl font-semibold text-fn-deep">Comisiones por empleado</h2>
          <div className="mt-4 overflow-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-fn-line text-left">
                  <th className="px-2 py-2">Empleado</th>
                  <th className="px-2 py-2">% actual</th>
                  <th className="px-2 py-2">Trámites cerrados</th>
                  <th className="px-2 py-2">Ventas</th>
                  <th className="px-2 py-2">Comisión total</th>
                  <th className="px-2 py-2">Acción</th>
                </tr>
              </thead>
              <tbody>
                {reportePorEmpleado.map((r) => (
                  <tr key={r.empleado.cuil} className="border-b border-fn-line/70">
                    <td className="px-2 py-2">
                      {r.empleado.nombre} {r.empleado.apellido}
                    </td>
                    <td className="px-2 py-2">{r.empleado.comisionPorcentajeDefault}%</td>
                    <td className="px-2 py-2">{r.tramites}</td>
                    <td className="px-2 py-2">{money(r.totalVentas)}</td>
                    <td className="px-2 py-2">{money(r.totalComision)}</td>
                    <td className="px-2 py-2">
                      <button
                        type="button"
                        className="rounded-sm border border-fn-line px-2 py-1 text-xs hover:bg-fn-line/30"
                        onClick={() =>
                          setEmpleadoForm({
                            cuil: r.empleado.cuil,
                            nombre: r.empleado.nombre,
                            apellido: r.empleado.apellido,
                            comisionPorcentajeDefault: r.empleado.comisionPorcentajeDefault,
                            activo: r.empleado.activo,
                          })
                        }
                      >
                        Editar comisión
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <form
            className="mt-5 grid gap-3 rounded-sm border border-fn-line bg-fn-cream/65 p-4 sm:grid-cols-5"
            onSubmit={(e) => {
              e.preventDefault()
              if (!empleadoForm.cuil.trim() || !empleadoForm.nombre.trim()) return
              dispatch({
                type: 'UPSERT_EMPLEADO',
                payload: {
                  cuil: empleadoForm.cuil.trim(),
                  nombre: empleadoForm.nombre.trim(),
                  apellido: empleadoForm.apellido.trim(),
                  comisionPorcentajeDefault: empleadoForm.comisionPorcentajeDefault,
                  activo: empleadoForm.activo,
                },
              })
            }}
          >
            <label className="text-xs font-medium text-fn-muted">
              CUIL
              <input
                value={empleadoForm.cuil}
                onChange={(e) => setEmpleadoForm((f) => ({ ...f, cuil: e.target.value.replace(/\D/g, '') }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Nombre
              <input
                value={empleadoForm.nombre}
                onChange={(e) => setEmpleadoForm((f) => ({ ...f, nombre: e.target.value }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Apellido
              <input
                value={empleadoForm.apellido}
                onChange={(e) => setEmpleadoForm((f) => ({ ...f, apellido: e.target.value }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              % Comisión personal
              <input
                type="number"
                value={
                  empleadoForm.comisionPorcentajeDefault === 0
                    ? ''
                    : empleadoForm.comisionPorcentajeDefault
                }
                onChange={(e) =>
                  setEmpleadoForm((f) => ({
                    ...f,
                    comisionPorcentajeDefault: Number(e.target.value || 0),
                  }))
                }
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="flex items-center gap-2 rounded-sm border border-fn-line bg-white px-3 py-2 text-sm">
              <input
                type="checkbox"
                checked={empleadoForm.activo}
                onChange={(e) => setEmpleadoForm((f) => ({ ...f, activo: e.target.checked }))}
              />
              Activo
            </label>
            <button
              type="submit"
              className="rounded-sm bg-fn-deep px-4 py-2 font-semibold text-fn-paper hover:bg-fn-accent sm:col-span-5"
            >
              Guardar empleado/comisión
            </button>
          </form>
        </section>

        <section className="rounded-sm border border-fn-line bg-white/90 p-5 shadow-sm lg:col-span-2">
          <h2 className="font-serif text-xl font-semibold text-fn-deep">Importar base antigua y limpiar</h2>
          <p className="mt-2 text-sm text-fn-muted">
            Pegá CSV/TSV/JSON o subí archivo. El sistema normaliza columnas de plan, precio, costos y comisión para reporte.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <input
              type="file"
              accept=".csv,.txt,.tsv,.json"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                const text = await file.text()
                setRawImport(text)
                setImportResult(parseLegacyImport(text))
              }}
              className="rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => setImportResult(parseLegacyImport(rawImport))}
              className="rounded-sm bg-fn-deep px-4 py-2 text-sm font-semibold text-fn-paper hover:bg-fn-accent"
            >
              Procesar texto
            </button>
            <button
              type="button"
              onClick={async () => {
                if (!importResult) return
                for (const r of importResult.rows) {
                  const saved = await dispatch({
                    type: 'UPSERT_PAQUETE',
                    payload: {
                      ...r,
                      incluyeCremacion: true,
                      activo: true,
                    },
                  })
                  if (!saved) break
                }
              }}
              className="rounded-sm border border-fn-line px-4 py-2 text-sm hover:bg-fn-line/30"
            >
              Pasar a limpio (planes)
            </button>
          </div>
          <textarea
            className="mt-3 h-36 w-full rounded-sm border border-fn-line bg-white px-3 py-2 font-mono text-xs"
            placeholder='Ejemplo CSV: nombre;precio;costoInsumos;costoServicios;comision'
            value={rawImport}
            onChange={(e) => setRawImport(e.target.value)}
          />

          {importResult ? (
            <div className="mt-4 space-y-3">
              <p className="text-sm text-fn-muted">
                Registros limpios: <strong className="text-fn-deep">{importResult.rows.length}</strong> · Rechazados:{' '}
                <strong className="text-fn-deep">{importResult.rejected}</strong>
              </p>
              {importStats ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3 text-sm">
                    <p className="text-fn-muted">Precio promedio</p>
                    <p className="font-semibold text-fn-deep">{money(importStats.precioProm)}</p>
                  </div>
                  <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3 text-sm">
                    <p className="text-fn-muted">Costo promedio</p>
                    <p className="font-semibold text-fn-deep">{money(importStats.costoProm)}</p>
                  </div>
                  <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3 text-sm">
                    <p className="text-fn-muted">Comisión promedio</p>
                    <p className="font-semibold text-fn-deep">{importStats.comisionProm.toFixed(2)}%</p>
                  </div>
                  <div className="rounded-sm border border-fn-line bg-fn-cream/65 p-3 text-sm">
                    <p className="text-fn-muted">Por nivel</p>
                    <p className="font-semibold text-fn-deep">
                      E:{importStats.byNivel.economico ?? 0} · S:{importStats.byNivel.estandar ?? 0} · P:{importStats.byNivel.premium ?? 0}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </section>

        <section className="rounded-sm border border-fn-line bg-white/90 p-5 shadow-sm lg:col-span-2">
          <h2 className="font-serif text-xl font-semibold text-fn-deep">Plantilla HTML de anuncio fúnebre</h2>
          <p className="mt-2 text-sm text-fn-muted">
            El admin puede definir el HTML del anuncio. Variables disponibles:
            <code className="ml-1 rounded bg-fn-line/60 px-1 py-0.5 font-mono text-xs">
              {`{{PLANTILLA_CODIGO}} {{NOMBRE_COMPLETO}} {{FECHA}} {{CONTACTO}} {{MENSAJE}}`}
            </code>
          </p>
          <label className="mt-3 block text-xs font-medium text-fn-muted">
            Código de plantilla
            <input
              value={anuncioConfig.code}
              onChange={(e) =>
                setAnuncioConfig((c) => ({
                  ...c,
                  code: e.target.value,
                }))
              }
              className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 font-mono text-xs"
            />
          </label>
          <textarea
            className="mt-3 h-40 w-full rounded-sm border border-fn-line bg-white px-3 py-2 font-mono text-xs"
            value={anuncioConfig.html}
            onChange={(e) =>
              setAnuncioConfig((c) => ({
                ...c,
                html: e.target.value,
              }))
            }
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-sm bg-fn-deep px-4 py-2 text-sm font-semibold text-fn-paper hover:bg-fn-accent"
              onClick={() => {
                setAnuncioTemplateConfig(anuncioConfig)
                setTemplateSaved(new Date().toISOString())
              }}
            >
              Guardar plantilla
            </button>
            <button
              type="button"
              className="rounded-sm border border-fn-line px-4 py-2 text-sm hover:bg-fn-line/30"
              onClick={() =>
                setAnuncioConfig({
                  code: 'ANUNCIO-CERDA-V1',
                  html: DEFAULT_ANUNCIO_TEMPLATE,
                })
              }
            >
              Restaurar plantilla base
            </button>
          </div>
          {templateSaved ? (
            <p className="mt-2 text-xs text-fn-muted">Plantilla guardada correctamente.</p>
          ) : null}
          <div className="mt-3 overflow-auto rounded-sm border border-fn-line bg-fn-cream/65 p-3">
            <p className="mb-2 text-xs uppercase tracking-[0.1em] text-fn-muted">Diccionario de variables</p>
            <table className="min-w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-fn-line text-left">
                  <th className="px-2 py-1.5 font-semibold text-fn-deep">Variable</th>
                  <th className="px-2 py-1.5 font-semibold text-fn-deep">Descripción</th>
                  <th className="px-2 py-1.5 font-semibold text-fn-deep">Ejemplo</th>
                </tr>
              </thead>
              <tbody>
                {ANUNCIO_VARIABLES_DICCIONARIO.map((v) => (
                  <tr key={v.key} className="border-b border-fn-line/60">
                    <td className="px-2 py-1.5 font-mono text-fn-deep">{v.key}</td>
                    <td className="px-2 py-1.5 text-fn-muted">{v.descripcion}</td>
                    <td className="px-2 py-1.5 text-fn-muted">{v.ejemplo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 rounded-sm border border-fn-line bg-white p-3">
            <p className="mb-2 text-xs uppercase tracking-[0.12em] text-fn-muted">Vista previa</p>
            <iframe
              title="Vista previa anuncio html"
              className="h-72 w-full rounded-sm border border-fn-line"
              srcDoc={anuncioPreview}
            />
          </div>
        </section>

        <section className="rounded-sm border border-fn-line bg-white/90 p-5 shadow-sm lg:col-span-2">
          <h2 className="font-serif text-xl font-semibold text-fn-deep">Avisos de trámites cerrados</h2>
          {closedLeads.length ? (
            <ul className="mt-4 space-y-3">
              {closedLeads.map((lead) => (
                <li key={lead.id} className="rounded-sm border border-fn-line bg-fn-cream/65 p-3">
                  <strong>{lead.fallecidoNombre} {lead.fallecidoApellido}</strong>
                  <textarea readOnly value={buildLeadPostText(lead)} aria-label="Texto del aviso"
                    className="mt-2 block w-full rounded-sm border border-fn-line bg-white p-2 text-sm" />
                  {lead.tieneFoto ? (
                    <a className="mt-2 inline-block underline" href={fotoUrl(lead.id)} target="_blank" rel="noreferrer">Ver foto</a>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : <p className="mt-3 text-sm">Todavía no hay trámites cerrados.</p>}
        </section>

        <section className="rounded-sm border border-fn-line bg-white/90 p-5 shadow-sm">
          <h2 className="font-serif text-xl font-semibold text-fn-deep">Alertas por posible broma</h2>
          <ul className="mt-4 space-y-3">
            {state.alertasSistema.filter((a) => a.tipo === 'otra').map((a) => (
              <li key={a.id} className="rounded-sm border border-fn-line bg-fn-cream/65 p-3 text-sm">
                <p className="font-semibold text-fn-deep">{a.titulo}</p>
                <p className="mt-1 text-fn-muted">{a.detalle}</p>
              </li>
            ))}
            {state.alertasSistema.filter((a) => a.tipo === 'otra').length === 0 ? (
              <li className="text-sm text-fn-muted">Sin alertas de broma.</li>
            ) : null}
          </ul>
        </section>

        <section id="solicitudes-admin" className="scroll-mt-4 rounded-sm border border-fn-line bg-white/90 p-5 shadow-sm">
          <h2 tabIndex={-1} className="font-serif text-xl font-semibold text-fn-deep">Solicitudes y asignación</h2>
          <label className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={soloSinAsignar} onChange={(e) => setSoloSinAsignar(e.target.checked)} />
            Mostrar solo sin asignar
          </label>
          {!solicitudesVisibles.length ? <p className="mt-2 text-sm text-fn-muted">No hay solicitudes para mostrar.</p> : null}
          <ul className="mt-4 space-y-3 text-sm">
            {solicitudesVisibles.map((l) => (
              <li key={l.id} className="rounded-sm border border-fn-line bg-fn-cream/65 p-3">
                <p className="font-semibold text-fn-deep">
                  {l.id} · {l.fallecidoNombre} {l.fallecidoApellido}
                </p>
                <p className="text-fn-muted">
                  Estado: {l.estado.replace('_', ' ')} · Empleado:{' '}
                  {l.asignadoEmpleadoCuil
                    ? state.empleados.find((e) => e.cuil === l.asignadoEmpleadoCuil)?.nombre ?? l.asignadoEmpleadoCuil
                    : 'sin asignar'}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-sm border border-fn-line bg-white/90 p-5 shadow-sm lg:col-span-2">
          <h2 className="font-serif text-xl font-semibold text-fn-deep">Planes cargados por administración</h2>
          <div className="mt-4 overflow-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-fn-line text-left">
                  <th className="px-2 py-2">Plan</th>
                  <th className="px-2 py-2">Nivel</th>
                  <th className="px-2 py-2">Precio venta</th>
                  <th className="px-2 py-2">Insumos</th>
                  <th className="px-2 py-2">Servicios</th>
                  <th className="px-2 py-2">Comisión</th>
                  <th className="px-2 py-2">Acción</th>
                </tr>
              </thead>
              <tbody>
                {state.paquetesFunerarios.map((p) => (
                  <tr key={p.id} className="border-b border-fn-line/70">
                    <td className="px-2 py-2">{p.nombre}</td>
                    <td className="px-2 py-2 capitalize">{p.nivel}</td>
                    <td className="px-2 py-2">{money(p.precioLista)}</td>
                    <td className="px-2 py-2">{money(p.costoInsumosBase ?? 0)}</td>
                    <td className="px-2 py-2">{money(p.costoServiciosBase ?? 0)}</td>
                    <td className="px-2 py-2">{p.comisionPorcentajeBase ?? 0}%</td>
                    <td className="px-2 py-2">
                      <button
                        type="button"
                        className="rounded-sm border border-fn-line px-2 py-1 text-xs hover:bg-fn-line/30"
                        onClick={() =>
                          setForm({
                            id: p.id,
                            nombre: p.nombre,
                            nivel: p.nivel,
                            precioLista: p.precioLista,
                            costoInsumosBase: p.costoInsumosBase ?? 0,
                            costoServiciosBase: p.costoServiciosBase ?? 0,
                            comisionPorcentajeBase: p.comisionPorcentajeBase ?? 0,
                          })
                        }
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-fn-muted">
            Paso 1: cargá identificación y nombre. Paso 2: precio/costos. Paso 3: comisión base del plan.
          </p>
          <form
            className="mt-5 grid gap-3 rounded-sm border border-fn-line bg-fn-cream/65 p-4 sm:grid-cols-3"
            onSubmit={(e) => {
              e.preventDefault()
              if (!form.id.trim() || !form.nombre.trim()) return
              dispatch({
                type: 'UPSERT_PAQUETE',
                payload: {
                  id: form.id.trim(),
                  nombre: form.nombre.trim(),
                  nivel: form.nivel,
                  precioLista: form.precioLista,
                  costoInsumosBase: form.costoInsumosBase,
                  costoServiciosBase: form.costoServiciosBase,
                  comisionPorcentajeBase: form.comisionPorcentajeBase,
                  incluyeCremacion: true,
                  activo: true,
                },
              })
            }}
          >
            <label className="text-xs font-medium text-fn-muted">
              ID del plan
              <input
                placeholder="ej: paq-nuevo"
                value={form.id}
                onChange={(e) => setForm((f) => ({ ...f, id: e.target.value }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Nombre del plan
              <input
                placeholder="ej: Paquete familiar básico"
                value={form.nombre}
                onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Nivel
              <select
                value={form.nivel}
                onChange={(e) => setForm((f) => ({ ...f, nivel: e.target.value as typeof f.nivel }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              >
                <option value="economico">economico</option>
                <option value="estandar">estandar</option>
                <option value="premium">premium</option>
              </select>
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Precio de venta
              <input
                type="number"
                placeholder="ej: 890000"
                value={form.precioLista === 0 ? '' : form.precioLista}
                onChange={(e) => setForm((f) => ({ ...f, precioLista: Number(e.target.value || 0) }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Costo de insumos
              <input
                type="number"
                placeholder="ej: 470000"
                value={form.costoInsumosBase === 0 ? '' : form.costoInsumosBase}
                onChange={(e) => setForm((f) => ({ ...f, costoInsumosBase: Number(e.target.value || 0) }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Costo de servicios
              <input
                type="number"
                placeholder="ej: 250000"
                value={form.costoServiciosBase === 0 ? '' : form.costoServiciosBase}
                onChange={(e) => setForm((f) => ({ ...f, costoServiciosBase: Number(e.target.value || 0) }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Comisión base (%)
              <input
                type="number"
                placeholder="ej: 4"
                value={form.comisionPorcentajeBase === 0 ? '' : form.comisionPorcentajeBase}
                onChange={(e) => setForm((f) => ({ ...f, comisionPorcentajeBase: Number(e.target.value || 0) }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <button
              type="submit"
              className="rounded-sm bg-fn-deep px-4 py-2 font-semibold text-fn-paper hover:bg-fn-accent sm:col-span-2"
            >
              Guardar plan
            </button>
            <button
              type="button"
              className="rounded-sm border border-fn-line px-4 py-2 font-semibold hover:bg-fn-line/30"
              onClick={() =>
                setForm({
                  id: '',
                  nombre: '',
                  nivel: 'estandar',
                  precioLista: 0,
                  costoInsumosBase: 0,
                  costoServiciosBase: 0,
                  comisionPorcentajeBase: 0,
                })
              }
            >
              Limpiar
            </button>
          </form>
        </section>

        <section className="rounded-sm border border-fn-line bg-white/90 p-5 shadow-sm lg:col-span-2">
          <h2 className="font-serif text-xl font-semibold text-fn-deep">Comisiones registradas</h2>
          <ul className="mt-4 grid gap-2 text-sm">
            {state.comisionesRegistro.slice(0, 6).map((c) => (
              <li key={c.id} className="rounded-sm border border-fn-line bg-fn-cream/65 p-3">
                {c.concepto}{c.cobertura ? ` · ${c.cobertura}` : ''} · {money(c.ventaMonto)} · {c.comisionPorcentaje}% ={' '}
                <strong>{money(c.comisionMonto)}</strong>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-sm border border-fn-line bg-white/90 p-5 shadow-sm lg:col-span-2">
          <h2 className="font-serif text-xl font-semibold text-fn-deep">Obras sociales, coberturas y seguros</h2>
          <p className="mt-2 text-sm text-fn-muted">
            Alta o actualización de cobertura/valor. Si el código existe, se actualiza.
          </p>
          <div className="mt-4 overflow-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-fn-line text-left">
                  <th className="px-2 py-2">Cod</th>
                  <th className="px-2 py-2">Nombre</th>
                  <th className="px-2 py-2">Cobertura</th>
                  <th className="px-2 py-2">Precio</th>
                  <th className="px-2 py-2">Activo</th>
                  <th className="px-2 py-2">Acción</th>
                </tr>
              </thead>
              <tbody>
                {state.seguros.map((s) => (
                  <tr key={s.cod} className="border-b border-fn-line/70">
                    <td className="px-2 py-2">{s.cod}</td>
                    <td className="px-2 py-2">{s.nombre}</td>
                    <td className="px-2 py-2">{s.cobertura ?? '—'}</td>
                    <td className="px-2 py-2">{money(s.precioLista ?? 0)}</td>
                    <td className="px-2 py-2">{s.activo === false ? 'No' : 'Sí'}</td>
                    <td className="px-2 py-2">
                      <button
                        type="button"
                        className="rounded-sm border border-fn-line px-2 py-1 text-xs hover:bg-fn-line/30"
                        onClick={() =>
                          setSeguroForm({
                            cod: String(s.cod),
                            nombre: s.nombre,
                            cobertura: s.cobertura ?? '',
                            precioLista: s.precioLista ?? 0,
                            activo: s.activo !== false,
                          })
                        }
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <form
            className="mt-5 grid gap-3 rounded-sm border border-fn-line bg-fn-cream/65 p-4 sm:grid-cols-5"
            onSubmit={(e) => {
              e.preventDefault()
              if (!seguroForm.nombre.trim()) return
              const cod = Number(seguroForm.cod || 0)
              const exists = cod > 0 && state.seguros.some((s) => s.cod === cod)
              if (exists) {
                dispatch({
                  type: 'UPDATE_SEGURO',
                  payload: {
                    cod,
                    nombre: seguroForm.nombre.trim(),
                    cobertura: seguroForm.cobertura.trim(),
                    precioLista: seguroForm.precioLista,
                    activo: seguroForm.activo,
                  },
                })
              } else {
                dispatch({
                  type: 'ADD_SEGURO',
                  payload: {
                    nombre: seguroForm.nombre.trim(),
                    cobertura: seguroForm.cobertura.trim(),
                    precioLista: seguroForm.precioLista,
                    activo: seguroForm.activo,
                  },
                })
              }
            }}
          >
            <label className="text-xs font-medium text-fn-muted">
              Código (opcional)
              <input
                placeholder="ej: 7"
                value={seguroForm.cod}
                onChange={(e) => setSeguroForm((f) => ({ ...f, cod: e.target.value.replace(/\D/g, '') }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Nombre seguro
              <input
                placeholder="ej: IRPA"
                value={seguroForm.nombre}
                onChange={(e) => setSeguroForm((f) => ({ ...f, nombre: e.target.value }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Cobertura
              <input
                placeholder="ej: plan velatorio + traslado"
                value={seguroForm.cobertura}
                onChange={(e) => setSeguroForm((f) => ({ ...f, cobertura: e.target.value }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Precio lista
              <input
                type="number"
                placeholder="ej: 350000"
                value={seguroForm.precioLista === 0 ? '' : seguroForm.precioLista}
                onChange={(e) => setSeguroForm((f) => ({ ...f, precioLista: Number(e.target.value || 0) }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="flex items-center gap-2 rounded-sm border border-fn-line bg-white px-3 py-2 text-sm">
              <input
                type="checkbox"
                checked={seguroForm.activo}
                onChange={(e) => setSeguroForm((f) => ({ ...f, activo: e.target.checked }))}
              />
              Activo
            </label>
            <button
              type="submit"
              className="rounded-sm bg-fn-deep px-4 py-2 font-semibold text-fn-paper hover:bg-fn-accent sm:col-span-5"
            >
              Guardar seguro
            </button>
            <button
              type="button"
              className="rounded-sm border border-fn-line px-4 py-2 font-semibold hover:bg-fn-line/30 sm:col-span-5"
              onClick={() =>
                setSeguroForm({
                  cod: '',
                  nombre: '',
                  cobertura: '',
                  precioLista: 0,
                  activo: true,
                })
              }
            >
              Limpiar
            </button>
          </form>
        </section>

        <section id="stock-admin" className="scroll-mt-4 rounded-sm border border-fn-line bg-white/90 p-5 shadow-sm lg:col-span-2">
          <h2 tabIndex={-1} className="font-serif text-xl font-semibold text-fn-deep">Carga de stock</h2>
          <p className="mt-2 text-sm text-fn-muted">
            Alta o actualización de artículos, mínimos y costo unitario.
          </p>
          <label className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={soloStockBajo} onChange={(e) => setSoloStockBajo(e.target.checked)} />
            Mostrar solo stock bajo
          </label>
          {!stockVisible.length ? <p className="mt-2 text-sm text-fn-muted">No hay artículos para mostrar.</p> : null}
          <div className="mt-4 overflow-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-fn-line text-left">
                  <th className="px-2 py-2">ID</th>
                  <th className="px-2 py-2">SKU</th>
                  <th className="px-2 py-2">Artículo</th>
                  <th className="px-2 py-2">Cant.</th>
                  <th className="px-2 py-2">Mínimo</th>
                  <th className="px-2 py-2">Precio</th>
                  <th className="px-2 py-2">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {stockVisible.map((a) => (
                  <tr key={a.id} className="border-b border-fn-line/70">
                    <td className="px-2 py-2">{a.id}</td>
                    <td className="px-2 py-2">{a.sku}</td>
                    <td className="px-2 py-2">{a.nombre}</td>
                    <td className="px-2 py-2">{a.cantidad}</td>
                    <td className="px-2 py-2">{a.stockMinimo}</td>
                    <td className="px-2 py-2">{money(a.precioUnitarioLista)}</td>
                    <td className="px-2 py-2">
                      <div className="flex flex-wrap gap-1">
                        <button
                          type="button"
                          className="rounded-sm border border-fn-line px-2 py-1 text-xs hover:bg-fn-line/30"
                          onClick={() =>
                            setStockForm({
                              id: a.id,
                              sku: a.sku,
                              nombre: a.nombre,
                              unidad: a.unidad,
                              cantidad: a.cantidad,
                              cantidadAnterior: a.cantidad,
                              stockMinimo: a.stockMinimo,
                              precioUnitarioLista: a.precioUnitarioLista,
                              proveedorPreferidoNombre: a.proveedorPreferidoNombre ?? '',
                            })
                          }
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="rounded-sm border border-fn-line px-2 py-1 text-xs hover:bg-fn-line/30"
                          onClick={() =>
                            dispatch({
                              type: 'AJUSTAR_STOCK',
                              payload: { id: a.id, delta: 1 },
                            })
                          }
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          className="rounded-sm border border-fn-line px-2 py-1 text-xs hover:bg-fn-line/30"
                          onClick={() =>
                            dispatch({
                              type: 'AJUSTAR_STOCK',
                              payload: { id: a.id, delta: -1 },
                            })
                          }
                        >
                          -1
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-fn-muted">
            Podés editar desde la tabla o ajustar rápido cantidad con +1/-1.
          </p>
          <form
            className="mt-5 grid gap-3 rounded-sm border border-fn-line bg-fn-cream/65 p-4 sm:grid-cols-4"
            onSubmit={async (e) => {
              e.preventDefault()
              if (!stockForm.id.trim() || !stockForm.nombre.trim()) return
              const saved = await dispatch({
                type: 'UPSERT_STOCK_ARTICULO',
                payload: {
                  id: stockForm.id.trim(),
                  sku: stockForm.sku.trim() || stockForm.id.trim(),
                  nombre: stockForm.nombre.trim(),
                  unidad: stockForm.unidad.trim() || 'unidad',
                  cantidad: stockForm.cantidad,
                  cantidadAnterior: stockForm.cantidadAnterior,
                  stockMinimo: stockForm.stockMinimo,
                  precioUnitarioLista: stockForm.precioUnitarioLista,
                  proveedorPreferidoNombre: stockForm.proveedorPreferidoNombre.trim() || undefined,
                },
              })
              if (saved) {
                setStockForm({
                  id: '', sku: '', nombre: '', unidad: 'unidad', cantidad: 0, cantidadAnterior: undefined,
                  stockMinimo: 0, precioUnitarioLista: 0, proveedorPreferidoNombre: '',
                })
              }
            }}
          >
            <label className="text-xs font-medium text-fn-muted">
              ID artículo
              <input
                placeholder="ej: ataud-roble"
                value={stockForm.id}
                readOnly={stockForm.cantidadAnterior !== undefined}
                onChange={(e) => setStockForm((f) => ({ ...f, id: e.target.value }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              SKU
              <input
                placeholder="ej: ATA-ROBLE-01"
                value={stockForm.sku}
                onChange={(e) => setStockForm((f) => ({ ...f, sku: e.target.value }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Nombre artículo
              <input
                placeholder="ej: Ataúd roble premium"
                value={stockForm.nombre}
                onChange={(e) => setStockForm((f) => ({ ...f, nombre: e.target.value }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Unidad
              <input
                placeholder="unidad"
                value={stockForm.unidad}
                onChange={(e) => setStockForm((f) => ({ ...f, unidad: e.target.value }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Cantidad actual
              <input
                type="number"
                placeholder="ej: 12"
                value={stockForm.cantidad === 0 ? '' : stockForm.cantidad}
                onChange={(e) => setStockForm((f) => ({ ...f, cantidad: Number(e.target.value || 0) }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Stock mínimo
              <input
                type="number"
                placeholder="ej: 4"
                value={stockForm.stockMinimo === 0 ? '' : stockForm.stockMinimo}
                onChange={(e) => setStockForm((f) => ({ ...f, stockMinimo: Number(e.target.value || 0) }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Precio unitario
              <input
                type="number"
                placeholder="ej: 420000"
                value={stockForm.precioUnitarioLista === 0 ? '' : stockForm.precioUnitarioLista}
                onChange={(e) => setStockForm((f) => ({ ...f, precioUnitarioLista: Number(e.target.value || 0) }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-fn-muted">
              Proveedor
              <input
                placeholder="ej: Proveedor Sur"
                value={stockForm.proveedorPreferidoNombre}
                onChange={(e) => setStockForm((f) => ({ ...f, proveedorPreferidoNombre: e.target.value }))}
                className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-sm"
              />
            </label>
            <button
              type="submit"
              className="rounded-sm bg-fn-deep px-4 py-2 font-semibold text-fn-paper hover:bg-fn-accent sm:col-span-4"
            >
              Guardar artículo de stock
            </button>
            <button
              type="button"
              className="rounded-sm border border-fn-line px-4 py-2 font-semibold hover:bg-fn-line/30 sm:col-span-4"
              onClick={() =>
                setStockForm({
                  id: '',
                  sku: '',
                  nombre: '',
                  unidad: 'unidad',
                  cantidad: 0,
                  cantidadAnterior: undefined,
                  stockMinimo: 0,
                  precioUnitarioLista: 0,
                  proveedorPreferidoNombre: '',
                })
              }
            >
              Limpiar
            </button>
          </form>
        </section>

        <section className="rounded-sm border border-fn-line bg-white/90 p-5 shadow-sm lg:col-span-2">
          <h2 className="font-serif text-xl font-semibold text-fn-deep">Historial de gestión (usuario + empresa)</h2>
          <p className="mt-2 text-sm text-fn-muted">
            Auditoría cronológica de acciones de familias, personal y administración.
          </p>
          <ul className="mt-4 max-h-72 space-y-2 overflow-auto text-sm">
            {state.historialEventos.slice(0, 80).map((h) => (
              <li key={h.id} className="rounded-sm border border-fn-line bg-fn-cream/65 p-3">
                <p className="text-xs uppercase tracking-[0.1em] text-fn-muted">
                  {h.alcance} · {h.tipo.replaceAll('_', ' ')}
                </p>
                <p className="mt-1 font-medium text-fn-deep">{h.detalle}</p>
                <p className="mt-1 text-xs text-fn-muted">
                  {new Date(h.fechaIso).toLocaleString('es-AR')} · {h.actor}
                </p>
              </li>
            ))}
            {state.historialEventos.length === 0 ? (
              <li className="text-fn-muted">Sin eventos registrados.</li>
            ) : null}
          </ul>
        </section>
      </div>
    </PanelShell>
  )
}
