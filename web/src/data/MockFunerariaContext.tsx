/* Context module: provider + hook. */
/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react'
import { initialFunerariaState } from './initialData'
import type {
  CausaMuerte,
  EstadoCivil,
  Familiar,
  Fallecido,
  FunerariaState,
  Muerte,
  Parentesco,
  Relacion,
  Seguro,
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

function nextCod<T extends { cod: number }>(rows: T[]): number {
  return rows.reduce((m, r) => Math.max(m, r.cod), 0) + 1
}

function nextCausaCod(rows: CausaMuerte[]): number {
  return rows.reduce((m, r) => Math.max(m, r.codCausaMuerte), 0) + 1
}

function nextRelCod(rows: Relacion[]): number {
  return rows.reduce((m, r) => Math.max(m, r.cod_relacion), 0) + 1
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
      return {
        ...state,
        seguros: [
          ...state.seguros,
          {
            cod,
            nombre: action.payload.nombre,
            cobertura: action.payload.cobertura,
          },
        ],
      }
    }
    case 'UPDATE_SEGURO':
      return {
        ...state,
        seguros: state.seguros.map((s) => (s.cod === action.payload.cod ? action.payload : s)),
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
