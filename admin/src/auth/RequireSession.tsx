import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { hasAdminSession } from './session'

export function RequireSession({ children }: { children: ReactNode }) {
  const location = useLocation()
  if (!hasAdminSession()) {
    return <Navigate to="/entrar" replace state={{ from: location.pathname }} />
  }
  return children
}
