/* Context module: provider + hook. */
/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react'
import { initialFunerariaState } from './initialData'
import type {
  AlertaSistema,
  CausaMuerte,
  ComisionRegistro,
  Empleado,
  EstadoCivil,
  Familiar,
  Fallecido,
  FunerariaState,
  HistorialEvento,
  LeadFamiliar,
  Muerte,
  PaqueteFunerario,
  Parentesco,
  Relacion,
  Seguro,
  StockArticulo,
  Telefono,
} from './types'

type Action =
  | { type: 'ADD_ESTADO_CIVIL'; payload: Omit<EstadoCivil, 'cod'> & { cod?: number } }
  | { type: 'UPDATE_ESTADO_CIVIL'; payload: EstadoCivil }
  | { type: 'DELETE_ESTADO_CIVIL'; payload: number }
  | { type: 'ADD_SEGURO'; payload: Omit<Seguro, 'cod'> & { cod?: number } }
  | { type: 'UPDATE_SEGURO'; payload: Seguro }
  | { type: 'DELETE_SEGURO'; payload: number }
  | { type: 'ADD_CAUSA'; payload: Omit<CausaMuerte, 'codCausaMuerte'> & { codCausaMuerte?: number } }
  | { type: 'UPDATE_CAUSA'; payload: CausaMuerte }
  | { type: 'DELETE_CAUSA'; payload: number }
  | { type: 'ADD_RELACION'; payload: Omit<Relacion, 'cod_relacion'> & { cod_relacion?: number } }
  | { type: 'UPDATE_RELACION'; payload: Relacion }
  | { type: 'DELETE_RELACION'; payload: number }
  | { type: 'ADD_FALLECIDO'; payload: Fallecido }
  | { type: 'UPDATE_FALLECIDO'; payload: Fallecido }
  | { type: 'ADD_MUERTE'; payload: Muerte }
  | { type: 'ADD_FAMILIAR'; payload: Familiar }
  | { type: 'ADD_TELEFONO'; payload: Telefono }
  | { type: 'ADD_PARENTEZCO'; payload: Parentesco }
  | { type: 'ADD_LEAD_FAMILIAR'; payload: Omit<LeadFamiliar, 'id' | 'fechaIso' | 'estado' | 'adminNotificado'> }
  | { type: 'TAKE_LEAD'; payload: { leadId: string; empleadoCuil: string } }
  | { type: 'SET_LEAD_SOSPECHA'; payload: { leadId: string; sospechaBroma: boolean } }
  | {
      type: 'CLOSE_LEAD_TRAMITE'
      payload: {
        leadId: string
        paqueteId: string
        costoInsumosFinal: number
        costoServiciosFinal: number
        fotoFallecidoDataUrl?: string
      }
    }
  | { type: 'UPSERT_PAQUETE'; payload: PaqueteFunerario }
  | { type: 'UPSERT_STOCK_ARTICULO'; payload: StockArticulo }
  | { type: 'UPSERT_EMPLEADO'; payload: Empleado }

function nextCod<T extends { cod: number }>(rows: T[]): number {
  return rows.reduce((m, r) => Math.max(m, r.cod), 0) + 1
}

function nextCausaCod(rows: CausaMuerte[]): number {
  return rows.reduce((m, r) => Math.max(m, r.codCausaMuerte), 0) + 1
}

function nextRelCod(rows: Relacion[]): number {
  return rows.reduce((m, r) => Math.max(m, r.cod_relacion), 0) + 1
}

function nextLeadId(rows: LeadFamiliar[]): string {
  const max = rows.reduce((m, r) => {
    const n = Number(r.id.replace(/\D/g, ''))
    return Number.isFinite(n) ? Math.max(m, n) : m
  }, 0)
  return `lead-${String(max + 1).padStart(3, '0')}`
}

function nextAlertId(rows: AlertaSistema[]): string {
  const max = rows.reduce((m, r) => {
    const n = Number(r.id.replace(/\D/g, ''))
    return Number.isFinite(n) ? Math.max(m, n) : m
  }, 0)
  return `al-${max + 1}`
}

function nextComisionId(rows: ComisionRegistro[]): string {
  const max = rows.reduce((m, r) => {
    const n = Number(r.id.replace(/\D/g, ''))
    return Number.isFinite(n) ? Math.max(m, n) : m
  }, 0)
  return `com-${max + 1}`
}

function nextHistorialId(rows: HistorialEvento[]): string {
  const max = rows.reduce((m, r) => {
    const n = Number(r.id.replace(/\D/g, ''))
    return Number.isFinite(n) ? Math.max(m, n) : m
  }, 0)
  return `hist-${max + 1}`
}

function pushHistorial(
  state: FunerariaState,
  event: Omit<HistorialEvento, 'id' | 'fechaIso'>,
  fechaIso = new Date().toISOString(),
): HistorialEvento[] {
  return [
    {
      id: nextHistorialId(state.historialEventos),
      fechaIso,
      ...event,
    },
    ...state.historialEventos,
  ]
}

function reducer(state: FunerariaState, action: Action): FunerariaState {
  switch (action.type) {
    case 'ADD_ESTADO_CIVIL': {
      const cod = action.payload.cod ?? nextCod(state.estadosCiviles)
      return {
        ...state,
        estadosCiviles: [...state.estadosCiviles, { cod, detalle: action.payload.detalle }],
      }
    }
    case 'UPDATE_ESTADO_CIVIL':
      return {
        ...state,
        estadosCiviles: state.estadosCiviles.map((e) =>
          e.cod === action.payload.cod ? action.payload : e,
        ),
      }
    case 'DELETE_ESTADO_CIVIL':
      return {
        ...state,
        estadosCiviles: state.estadosCiviles.filter((e) => e.cod !== action.payload),
      }
    case 'ADD_SEGURO': {
      const cod = action.payload.cod ?? nextCod(state.seguros)
      const row: Seguro = {
        cod,
        nombre: action.payload.nombre,
        cobertura: action.payload.cobertura,
        precioLista: action.payload.precioLista,
        activo: action.payload.activo,
      }
      return {
        ...state,
        seguros: [...state.seguros, row],
        historialEventos: pushHistorial(state, {
          alcance: 'empresa',
          tipo: 'seguro_actualizado',
          referenciaId: String(cod),
          actor: 'Administración',
          detalle: `Seguro ${row.nombre} creado/actualizado.`,
        }),
      }
    }
    case 'UPDATE_SEGURO':
      return {
        ...state,
        seguros: state.seguros.map((s) => (s.cod === action.payload.cod ? action.payload : s)),
        historialEventos: pushHistorial(state, {
          alcance: 'empresa',
          tipo: 'seguro_actualizado',
          referenciaId: String(action.payload.cod),
          actor: 'Administración',
          detalle: `Seguro ${action.payload.nombre} actualizado.`,
        }),
      }
    case 'DELETE_SEGURO':
      return { ...state, seguros: state.seguros.filter((s) => s.cod !== action.payload) }
    case 'ADD_CAUSA': {
      const codCausaMuerte =
        action.payload.codCausaMuerte ?? nextCausaCod(state.causasMuertes)
      return {
        ...state,
        causasMuertes: [
          ...state.causasMuertes,
          { codCausaMuerte, detalle: action.payload.detalle },
        ],
      }
    }
    case 'UPDATE_CAUSA':
      return {
        ...state,
        causasMuertes: state.causasMuertes.map((c) =>
          c.codCausaMuerte === action.payload.codCausaMuerte ? action.payload : c,
        ),
      }
    case 'DELETE_CAUSA':
      return {
        ...state,
        causasMuertes: state.causasMuertes.filter((c) => c.codCausaMuerte !== action.payload),
      }
    case 'ADD_RELACION': {
      const cod_relacion =
        action.payload.cod_relacion ?? nextRelCod(state.relaciones)
      return {
        ...state,
        relaciones: [
          ...state.relaciones,
          { cod_relacion, detalle: action.payload.detalle },
        ],
      }
    }
    case 'UPDATE_RELACION':
      return {
        ...state,
        relaciones: state.relaciones.map((r) =>
          r.cod_relacion === action.payload.cod_relacion ? action.payload : r,
        ),
      }
    case 'DELETE_RELACION':
      return {
        ...state,
        relaciones: state.relaciones.filter((r) => r.cod_relacion !== action.payload),
      }
    case 'ADD_FALLECIDO':
      if (state.fallecidos.some((f) => f.cuil === action.payload.cuil)) return state
      return { ...state, fallecidos: [...state.fallecidos, action.payload] }
    case 'UPDATE_FALLECIDO':
      return {
        ...state,
        fallecidos: state.fallecidos.map((f) =>
          f.cuil === action.payload.cuil ? action.payload : f,
        ),
      }
    case 'ADD_MUERTE': {
      const rest = state.muertes.filter(
        (m) => !(m.CUIL === action.payload.CUIL && m.codCausaMuerte === action.payload.codCausaMuerte),
      )
      return { ...state, muertes: [...rest, action.payload] }
    }
    case 'ADD_FAMILIAR':
      if (state.familiares.some((f) => f.cuil === action.payload.cuil)) return state
      return { ...state, familiares: [...state.familiares, action.payload] }
    case 'ADD_TELEFONO': {
      const exists = state.telefonos.some(
        (t) => t.CUIL === action.payload.CUIL && t.Telefono === action.payload.Telefono,
      )
      if (exists) return state
      return { ...state, telefonos: [...state.telefonos, action.payload] }
    }
    case 'ADD_PARENTEZCO': {
      const exists = state.parentescos.some(
        (p) =>
          p.fallecido === action.payload.fallecido &&
          p.familiar === action.payload.familiar,
      )
      if (exists) return state
      return { ...state, parentescos: [...state.parentescos, action.payload] }
    }
    case 'ADD_LEAD_FAMILIAR': {
      const id = nextLeadId(state.leadsFamiliares)
      const fechaIso = new Date().toISOString()
      const sospechaBroma = action.payload.sospechaBroma ?? false
      const lead: LeadFamiliar = {
        ...action.payload,
        id,
        fechaIso,
        estado: 'nuevo',
        adminNotificado: sospechaBroma,
      }
      const alerts = [...state.alertasSistema]
      if (sospechaBroma) {
        alerts.unshift({
          id: nextAlertId(state.alertasSistema),
          tipo: 'otra',
          titulo: `Lead ${id} marcado como posible broma`,
          detalle: `Revisar contacto ${lead.contactoNombre} (${lead.contactoTelefono}) antes de asignar personal.`,
          severidad: 'advertencia',
          fechaIso,
          leida: false,
        })
      }
      return {
        ...state,
        leadsFamiliares: [lead, ...state.leadsFamiliares],
        alertasSistema: alerts,
        historialEventos: pushHistorial(
          state,
          {
            alcance: 'usuario',
            tipo: 'lead_creada',
            referenciaId: id,
            actor: 'Portal familias',
            detalle: `Solicitud creada para ${lead.fallecidoNombre} ${lead.fallecidoApellido}.`,
          },
          fechaIso,
        ),
      }
    }
    case 'TAKE_LEAD':
      return {
        ...state,
        leadsFamiliares: state.leadsFamiliares.map((l) =>
          l.id === action.payload.leadId
            ? { ...l, estado: 'en_tramite', asignadoEmpleadoCuil: action.payload.empleadoCuil }
            : l,
        ),
        historialEventos: pushHistorial(state, {
          alcance: 'usuario',
          tipo: 'lead_tomada',
          referenciaId: action.payload.leadId,
          actor: `Empleado ${action.payload.empleadoCuil}`,
          detalle: `Lead ${action.payload.leadId} tomada por personal.`,
        }),
      }
    case 'SET_LEAD_SOSPECHA': {
      const fechaIso = new Date().toISOString()
      const lead = state.leadsFamiliares.find((l) => l.id === action.payload.leadId)
      if (!lead) return state
      const updated = state.leadsFamiliares.map((l) =>
        l.id === action.payload.leadId
          ? { ...l, sospechaBroma: action.payload.sospechaBroma, adminNotificado: action.payload.sospechaBroma || l.adminNotificado }
          : l,
      )
      const shouldAlert = action.payload.sospechaBroma && !lead.adminNotificado
      return {
        ...state,
        leadsFamiliares: updated,
        alertasSistema: shouldAlert
          ? [
              {
                id: nextAlertId(state.alertasSistema),
                tipo: 'otra',
                titulo: `Alerta de posible broma en ${lead.id}`,
                detalle: `El personal marcó la lead ${lead.id} como sospechosa.`,
                severidad: 'advertencia',
                fechaIso,
                leida: false,
              },
              ...state.alertasSistema,
            ]
          : state.alertasSistema,
        historialEventos: pushHistorial(
          state,
          {
            alcance: 'usuario',
            tipo: 'lead_sospecha',
            referenciaId: action.payload.leadId,
            actor: 'Personal',
            detalle: action.payload.sospechaBroma
              ? `Lead ${action.payload.leadId} marcada como posible broma.`
              : `Lead ${action.payload.leadId} desmarcada de sospecha.`,
          },
          fechaIso,
        ),
      }
    }
    case 'CLOSE_LEAD_TRAMITE': {
      const lead = state.leadsFamiliares.find((l) => l.id === action.payload.leadId)
      if (!lead || !lead.asignadoEmpleadoCuil) return state
      const paquete = state.paquetesFunerarios.find((p) => p.id === action.payload.paqueteId)
      if (!paquete) return state
      const empleado = state.empleados.find((e) => e.cuil === lead.asignadoEmpleadoCuil)
      const porcentaje = empleado?.comisionPorcentajeDefault ?? paquete.comisionPorcentajeBase ?? 0
      const comisionMonto = Math.round((paquete.precioLista * porcentaje) / 100)
      const fechaIso = new Date().toISOString()
      return {
        ...state,
        leadsFamiliares: state.leadsFamiliares.map((l) =>
          l.id === action.payload.leadId
            ? {
                ...l,
                estado: 'cerrado',
                paqueteId: action.payload.paqueteId,
                costoInsumosFinal: action.payload.costoInsumosFinal,
                costoServiciosFinal: action.payload.costoServiciosFinal,
                fotoFallecidoDataUrl: action.payload.fotoFallecidoDataUrl ?? l.fotoFallecidoDataUrl,
              }
            : l,
        ),
        comisionesRegistro: [
          {
            id: nextComisionId(state.comisionesRegistro),
            empleadoCuil: lead.asignadoEmpleadoCuil,
            concepto: `Cierre de trámite ${lead.id} (${paquete.nombre})`,
            ventaMonto: paquete.precioLista,
            comisionPorcentaje: porcentaje,
            comisionMonto,
            fechaIso,
            referenciaTipo: 'paquete',
            referenciaId: paquete.id,
          },
          ...state.comisionesRegistro,
        ],
        historialEventos: pushHistorial(
          state,
          {
            alcance: 'usuario',
            tipo: 'lead_cerrada',
            referenciaId: action.payload.leadId,
            actor: `Empleado ${lead.asignadoEmpleadoCuil}`,
            detalle: `Trámite ${action.payload.leadId} cerrado con plan ${paquete.nombre}. Comisión ${porcentaje}%${action.payload.fotoFallecidoDataUrl ? ' y foto cargada.' : '.'}`,
          },
          fechaIso,
        ),
      }
    }
    case 'UPSERT_PAQUETE': {
      const exists = state.paquetesFunerarios.some((p) => p.id === action.payload.id)
      return {
        ...state,
        paquetesFunerarios: exists
          ? state.paquetesFunerarios.map((p) => (p.id === action.payload.id ? action.payload : p))
          : [action.payload, ...state.paquetesFunerarios],
        historialEventos: pushHistorial(state, {
          alcance: 'empresa',
          tipo: 'plan_actualizado',
          referenciaId: action.payload.id,
          actor: 'Administración',
          detalle: `Plan ${action.payload.nombre} creado/actualizado.`,
        }),
      }
    }
    case 'UPSERT_STOCK_ARTICULO': {
      const exists = state.stockArticulos.some((a) => a.id === action.payload.id)
      return {
        ...state,
        stockArticulos: exists
          ? state.stockArticulos.map((a) => (a.id === action.payload.id ? action.payload : a))
          : [action.payload, ...state.stockArticulos],
        historialEventos: pushHistorial(state, {
          alcance: 'empresa',
          tipo: 'stock_actualizado',
          referenciaId: action.payload.id,
          actor: 'Administración',
          detalle: `Stock ${action.payload.nombre} actualizado. Cantidad ${action.payload.cantidad}.`,
        }),
      }
    }
    case 'UPSERT_EMPLEADO': {
      const exists = state.empleados.some((e) => e.cuil === action.payload.cuil)
      return {
        ...state,
        empleados: exists
          ? state.empleados.map((e) => (e.cuil === action.payload.cuil ? action.payload : e))
          : [action.payload, ...state.empleados],
        historialEventos: pushHistorial(state, {
          alcance: 'empresa',
          tipo: 'comision_actualizada',
          referenciaId: action.payload.cuil,
          actor: 'Administración',
          detalle: `Comisión de ${action.payload.nombre} ${action.payload.apellido} actualizada a ${action.payload.comisionPorcentajeDefault}%.`,
        }),
      }
    }
    default:
      return state
  }
}

type Ctx = {
  state: FunerariaState
  dispatch: React.Dispatch<Action>
}

const MockFunerariaContext = createContext<Ctx | null>(null)

export function MockFunerariaProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialFunerariaState)
  const value = useMemo(() => ({ state, dispatch }), [state])
  return (
    <MockFunerariaContext.Provider value={value}>{children}</MockFunerariaContext.Provider>
  )
}

export function useMockFuneraria() {
  const ctx = useContext(MockFunerariaContext)
  if (!ctx) throw new Error('useMockFuneraria debe usarse dentro de MockFunerariaProvider')
  return ctx
}
