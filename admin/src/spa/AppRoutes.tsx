import { Navigate, Route, Routes } from 'react-router-dom'
import AdminLayout from '../admin/AdminLayout'
import AdminCatalogosPage from '../admin/AdminCatalogosPage'
import AdminCobranzasPage from '../admin/AdminCobranzasPage'
import AdminDashboardPage from '../admin/AdminDashboardPage'
import AdminFamiliaresPage from '../admin/AdminFamiliaresPage'
import AdminFallecidosPage from '../admin/AdminFallecidosPage'
import LoginPage from '../auth/LoginPage'
import { RequireSession } from '../auth/RequireSession'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/entrar" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <RequireSession>
            <AdminLayout />
          </RequireSession>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="fallecidos" element={<AdminFallecidosPage />} />
        <Route path="familiares" element={<AdminFamiliaresPage />} />
        <Route path="catalogos" element={<AdminCatalogosPage />} />
        <Route path="cobranzas" element={<AdminCobranzasPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
