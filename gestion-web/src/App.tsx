import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { RootErrorBoundary } from './components/RootErrorBoundary'
import { GestionProvider } from './data/GestionContext'
import { AccesoGestion } from './components/AccesoGestion'
import { PresentacionPage } from './presentacion/PresentacionPage'
import { ClientePortal } from './pages/ClientePortal'
import { EmpleadoWorkflowPage } from './pages/EmpleadoWorkflowPage'
import { AdminWorkflowPage } from './pages/AdminWorkflowPage'

export function App() {
  return (
    <RootErrorBoundary>
      <GestionProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<PresentacionPage />} />
            <Route path="/cliente" element={<AccesoGestion role="familia"><ClientePortal /></AccesoGestion>} />
            <Route path="/empleado" element={<AccesoGestion role="empleado"><EmpleadoWorkflowPage /></AccesoGestion>} />
            <Route path="/admin" element={<AccesoGestion role="admin"><AdminWorkflowPage /></AccesoGestion>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </GestionProvider>
    </RootErrorBoundary>
  )
}
