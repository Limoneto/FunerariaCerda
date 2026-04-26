import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { RootErrorBoundary } from './components/RootErrorBoundary'
import { MockFunerariaProvider } from './data/MockFunerariaContext'
import { PresentacionPage } from './presentacion/PresentacionPage'
import { ClientePortal } from './pages/ClientePortal'
import { EmpleadoWorkflowPage } from './pages/EmpleadoWorkflowPage'
import { AdminWorkflowPage } from './pages/AdminWorkflowPage'

export function App() {
  return (
    <RootErrorBoundary>
      <MockFunerariaProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<PresentacionPage />} />
            <Route path="/cliente" element={<ClientePortal />} />
            <Route path="/empleado" element={<EmpleadoWorkflowPage />} />
            <Route path="/admin" element={<AdminWorkflowPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </MockFunerariaProvider>
    </RootErrorBoundary>
  )
}
