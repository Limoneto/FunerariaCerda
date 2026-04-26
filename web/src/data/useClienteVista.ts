import { useMemo } from 'react'
import { getClienteVista } from './funerariaSelectors'
import { useMockFuneraria } from './MockFunerariaContext'

export function useClienteVista(familiarCuil: string | null) {
  const { state } = useMockFuneraria()
  return useMemo(() => getClienteVista(state, familiarCuil), [state, familiarCuil])
}
