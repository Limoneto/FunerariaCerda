/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Empleado, FunerariaState, LeadFamiliar, PaqueteFunerario, Seguro, StockArticulo, LineaPrestacion, ServicioCatalogo, InsumoServicio } from './types'

export type Role = 'admin' | 'empleado' | 'familia'
type Session = {
  role: Role | null
  portal: 'familias' | 'interno' | 'mixto'
  esAdminDjango: boolean
  empleadoCuil: string | null
  familiarCuil: string | null
  csrfToken: string
}

type Action =
  | { type: 'ADD_LEAD_FAMILIAR'; payload: Pick<LeadFamiliar, 'id' | 'contactoNombre' | 'contactoTelefono' | 'fallecidoNombre' | 'fallecidoApellido' | 'fallecidoCuil' | 'observaciones'> }
  | { type: 'TAKE_LEAD'; payload: { leadId: string } }
  | { type: 'SET_LEAD_SOSPECHA'; payload: { leadId: string; sospechaBroma: boolean } }
  | {
      type: 'CLOSE_LEAD_TRAMITE'
      payload: { leadId: string; paqueteId?: string; prestaciones?: LineaPrestacion[]; costoInsumosFinal: number; costoServiciosFinal: number; fotoFallecidoDataUrl?: string }
    }
  | { type: 'UPSERT_PAQUETE'; payload: PaqueteFunerario }
  | { type: 'UPSERT_STOCK_ARTICULO'; payload: StockArticulo & { cantidadAnterior?: number } }
  | { type: 'AJUSTAR_STOCK'; payload: { id: string; delta: 1 | -1 } }
  | { type: 'UPSERT_EMPLEADO'; payload: Empleado }
  | { type: 'ADD_SEGURO'; payload: Omit<Seguro, 'cod'> }
  | { type: 'UPDATE_SEGURO'; payload: Seguro }
  | { type: 'GUARDAR_SERVICIO'; payload: Omit<ServicioCatalogo, 'id' | 'insumos' | 'costo'> & { id?: number; insumos: InsumoServicio[]; costo: number } }
  | { type: 'REGISTRAR_PRESTACION'; payload: LineaPrestacion & { id: string } }
  | { type: 'LEER_AVISO'; payload: { id: number } }
  | { type: 'LEER_AVISOS'; payload: Record<string, never> }
  | { type: 'AGENDAR_VELATORIO'; payload: { leadId: string; fecha: string | null; sala: string } }
  | { type: 'AGREGAR_TAREA'; payload: { leadId: string; id: string; titulo: string } }
  | { type: 'COMPLETAR_TAREA'; payload: { leadId: string; id: string; completada: boolean } }
  | { type: 'ADJUNTAR_DOCUMENTO'; payload: { leadId: string; id: string; nombre: string; contenido: string } }
  | { type: 'LIQUIDAR_COMISIONES'; payload: { id: string; empleadoCuil: string; paquetes: string[]; servicios: string[]; referencia: string } }

const base = '/api/gestion/'
export const fotoUrl = (id: string) => base + 'solicitudes/' + encodeURIComponent(id) + '/foto/'
export const documentoUrl = (leadId: string, id: string) => base + 'solicitudes/' + encodeURIComponent(leadId) + '/documentos/' + encodeURIComponent(id) + '/'

const emptyState: FunerariaState = {
  estadosCiviles: [], seguros: [], causasMuertes: [], relaciones: [], fallecidos: [],
  muertes: [], familiares: [], telefonos: [], parentescos: [], empleados: [],
  stockArticulos: [], pedidosSuministro: [], combosPlanes: [], paquetesFunerarios: [],
  alertasSistema: [], comisionesRegistro: [], leadsFamiliares: [], historialEventos: [],
  serviciosCatalogo: [], avisosDueno: { sinLeer: 0, items: [] },
}

class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function api<T>(path: string, data?: object, token?: string): Promise<T> {
  const response = await fetch(base + path, data ? {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token ?? '' },
    body: JSON.stringify(data),
  } : undefined)

  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new ApiError('El servidor de gestión no está disponible.', response.status)
  }
  if (!response.ok) {
    const problem: { error?: string } = await response.json()
    throw new ApiError(problem.error ?? 'No se pudo completar la operación.', response.status)
  }
  return response.json() as Promise<T>
}

function actionPath(action: Action): string {
  switch (action.type) {
    case 'ADD_LEAD_FAMILIAR': return 'solicitudes/'
    case 'TAKE_LEAD': return 'solicitudes/' + action.payload.leadId + '/tomar/'
    case 'SET_LEAD_SOSPECHA': return 'solicitudes/' + action.payload.leadId + '/marcar/'
    case 'CLOSE_LEAD_TRAMITE': return 'solicitudes/' + action.payload.leadId + '/cerrar/'
    case 'UPSERT_PAQUETE': return 'planes/'
    case 'UPSERT_STOCK_ARTICULO': return 'articulos/'
    case 'AJUSTAR_STOCK': return 'articulos/ajustar/'
    case 'UPSERT_EMPLEADO': return 'empleados/'
    case 'ADD_SEGURO': return 'seguros/'
    case 'UPDATE_SEGURO': return 'seguros/' + action.payload.cod + '/'
    case 'GUARDAR_SERVICIO': return 'servicios/'
    case 'REGISTRAR_PRESTACION': return 'prestaciones/'
    case 'LEER_AVISO': return 'avisos/' + action.payload.id + '/leer/'
    case 'LEER_AVISOS': return 'avisos/leer/'
    case 'AGENDAR_VELATORIO': return 'solicitudes/' + action.payload.leadId + '/velatorio/'
    case 'AGREGAR_TAREA': return 'solicitudes/' + action.payload.leadId + '/tareas/'
    case 'COMPLETAR_TAREA': return 'solicitudes/' + action.payload.leadId + '/tareas/' + action.payload.id + '/'
    case 'ADJUNTAR_DOCUMENTO': return 'solicitudes/' + action.payload.leadId + '/documentos/'
    case 'LIQUIDAR_COMISIONES': return 'comisiones/liquidar/'
  }
}

function message(error: unknown) {
  return error instanceof Error ? error.message : 'No se pudo conectar con el servidor.'
}

type Context = {
  session: Session | null
  state: FunerariaState
  ready: boolean
  sessionError: string
  dataError: string
  actionError: string
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  dispatch: (action: Action) => Promise<boolean>
}

const GestionContext = createContext<Context | null>(null)

export function GestionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [state, setState] = useState(emptyState)
  const [ready, setReady] = useState(false)
  const [sessionError, setSessionError] = useState('')
  const [dataError, setDataError] = useState('')
  const [actionError, setActionError] = useState('')
  const epoch = useRef(0)
  const requestNumber = useRef(0)

  const applySession = useCallback((next: Session) => {
    epoch.current += 1
    setState(emptyState)
    setReady(false)
    setActionError('')
    setDataError('')
    setSessionError('')
    setSession(next)
  }, [])

  useEffect(() => {
    let current = true
    api<Session>('sesion/').then(
      (next) => { if (current) applySession(next) },
      (error: unknown) => { if (current) setSessionError(message(error)) },
    )
    return () => { current = false }
  }, [applySession])

  const refresh = useCallback(async () => {
    const version = epoch.current
    const number = ++requestNumber.current
    try {
      const next = await api<FunerariaState>('estado/')
      if (version !== epoch.current || number !== requestNumber.current) return
      setState(next)
      setReady(true)
      setDataError('')
    } catch (error) {
      if (version !== epoch.current || number !== requestNumber.current) return
      if (error instanceof ApiError && [401, 403].includes(error.status)) {
        setReady(false)
        setState(emptyState)
        try {
          const next = await api<Session>('sesion/')
          if (version === epoch.current && number === requestNumber.current) applySession(next)
        } catch {
          setDataError('No se pudo verificar la sesión. Actualizá la página.')
        }
      } else {
        setDataError(message(error))
      }
    }
  }, [applySession])

  useEffect(() => {
    if (!session?.role) return
    const initial = window.setTimeout(() => { void refresh() }, 0)
    const timer = window.setInterval(() => { void refresh() }, 5000)
    return () => {
      window.clearTimeout(initial)
      window.clearInterval(timer)
    }
  }, [session, refresh])

  async function login(username: string, password: string) {
    applySession(await api<Session>('entrar/', { username, password }, session?.csrfToken))
  }

  async function logout() {
    try {
      applySession(await api<Session>('salir/', {}, session?.csrfToken))
    } catch (error) {
      setActionError(message(error))
    }
  }

  async function dispatch(action: Action): Promise<boolean> {
    const version = epoch.current
    setActionError('')
    try {
      await api(actionPath(action), action.payload, session?.csrfToken)
    } catch (error) {
      if (version === epoch.current) {
        setActionError(message(error))
        void refresh()
      }
      return false
    }
    if (version === epoch.current) void refresh()
    return true
  }

  return (
    <GestionContext.Provider value={{ session, state, ready, sessionError, dataError, actionError, login, logout, dispatch }}>
      {children}
    </GestionContext.Provider>
  )
}

export function useGestion() {
  const context = useContext(GestionContext)
  if (!context) throw new Error('Falta GestionProvider')
  return context
}
