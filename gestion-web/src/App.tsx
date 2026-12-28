import { useEffect, type ReactNode } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { RootErrorBoundary } from './components/RootErrorBoundary'
import { GestionProvider, type Role } from './data/GestionContext'
import { AccesoGestion } from './components/AccesoGestion'
import { PresentacionPage } from './presentacion/PresentacionPage'
import { ClientePortal } from './pages/ClientePortal'
import { EmpleadoWorkflowPage } from './pages/EmpleadoWorkflowPage'
import { AdminWorkflowPage } from './pages/AdminWorkflowPage'

const portalRoutes: Record<Role, string> = {
  familia: 'cliente',
  empleado: 'empleado',
  admin: 'admin',
}

function PortalRedirect({ url }: { url: string }) {
  useEffect(() => { window.location.replace(url) }, [url])

  return <p className="p-6">Abriendo el portal de prueba. <a className="underline" href={url}>Continuar al portal</a></p>
}

function PortalAccess({ role, children }: { role: Role; children: ReactNode }) {
  const origin = role === 'familia'
    ? import.meta.env.VITE_FAMILY_PORTAL_ORIGIN
    : import.meta.env.VITE_INTERNAL_PORTAL_ORIGIN

  if (origin && new URL(origin).origin !== window.location.origin) {
    return <PortalRedirect url={new URL('/#/' + portalRoutes[role], origin).href} />
  }

  return (
    <GestionProvider>
      <AccesoGestion role={role}>{children}</AccesoGestion>
    </GestionProvider>
  )
}

export function App() {
  return (
    <RootErrorBoundary>
      <HashRouter>
        <Routes>
          <Route path="/" element={<PresentacionPage />} />
          <Route path="/cliente" element={<PortalAccess role="familia"><ClientePortal /></PortalAccess>} />
          <Route path="/empleado" element={<PortalAccess role="empleado"><EmpleadoWorkflowPage /></PortalAccess>} />
          <Route path="/admin" element={<PortalAccess role="admin"><AdminWorkflowPage /></PortalAccess>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </RootErrorBoundary>
  )
}
