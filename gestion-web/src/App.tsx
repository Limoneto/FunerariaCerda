import { HashRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { RootErrorBoundary } from './components/RootErrorBoundary'
import { GestionProvider, useGestion } from './data/GestionContext'
import { AccesoGestion } from './components/AccesoGestion'
import { PanelShell } from './components/PanelShell'
import { PresentacionPage } from './presentacion/PresentacionPage'
import { ClientePortal } from './pages/ClientePortal'
import { EmpleadoWorkflowPage } from './pages/EmpleadoWorkflowPage'
import { AdminWorkflowPage } from './pages/AdminWorkflowPage'

function EntradaGestion() {
  const { session } = useGestion()
  if (session?.role === 'empleado') return <Navigate to="/empleado" replace />
  if (session?.role === 'admin') return <Navigate to="/admin" replace />
  return (
    <PanelShell titulo="Gestión interna" nav={[]}>
      <div className="mx-auto grid max-w-md gap-3 rounded-lg border border-fn-line bg-white p-6">
        <Link className="rounded bg-fn-deep p-3 text-center font-semibold text-white" to="/empleado">
          Entrar como personal
        </Link>
        <Link className="rounded border border-fn-line p-3 text-center font-semibold" to="/admin">
          Entrar a administración
        </Link>
      </div>
    </PanelShell>
  )
}

function RutasGestion() {
  const { session, sessionError } = useGestion()
  if (!session && !sessionError) return <p role="status" className="p-6 text-sm">Conectando…</p>
  const interno = session?.portal === 'interno'
  const gestion = interno || session?.portal === 'mixto'
  return (
    <Routes>
      <Route path="/" element={interno ? <EntradaGestion /> : <PresentacionPage />} />
      {!interno ? <Route path="/cliente" element={<AccesoGestion role="familia"><ClientePortal /></AccesoGestion>} /> : null}
      {gestion ? (
        <>
          <Route path="/empleado" element={<AccesoGestion role="empleado"><EmpleadoWorkflowPage /></AccesoGestion>} />
          <Route path="/admin" element={<AccesoGestion role="admin"><AdminWorkflowPage /></AccesoGestion>} />
        </>
      ) : null}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export function App() {
  return (
    <RootErrorBoundary>
      <GestionProvider>
        <HashRouter>
          <RutasGestion />
        </HashRouter>
      </GestionProvider>
    </RootErrorBoundary>
  )
}
