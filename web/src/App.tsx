import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { RootErrorBoundary } from './components/RootErrorBoundary'
import { MockFunerariaProvider } from './data/MockFunerariaContext'
import { PresentacionPage } from './presentacion/PresentacionPage'
import { AdminPanel } from './pages/AdminPanel'
import { ClientePortal } from './pages/ClientePortal'
import { EmpleadoPanel } from './pages/EmpleadoPanel'

export function App() {
  return (
    <RootErrorBoundary>
      <MockFunerariaProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<PresentacionPage />} />
            <Route path="/cliente" element={<ClientePortal />} />
            <Route path="/empleado" element={<EmpleadoPanel />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </MockFunerariaProvider>
    </RootErrorBoundary>
  )
}
