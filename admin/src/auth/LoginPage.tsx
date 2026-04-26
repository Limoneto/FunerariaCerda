import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { hasAdminSession, loginPasswordHint, setAdminSession, verifyAdminPassword } from './session'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  if (hasAdminSession()) {
    return <Navigate to={from === '/entrar' ? '/' : from} replace />
  }

  const hint = loginPasswordHint()

  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-lg border border-ad-border bg-ad-surface p-8 shadow-xl">
        <h1 className="text-xl font-semibold text-ad-text">Panel funeraria</h1>
        <p className="mt-2 text-sm text-ad-muted">Acceso restringido al personal interno.</p>
        <p className="mt-2 text-xs leading-relaxed text-ad-muted">
          Los familiares no usan esta pantalla: en el sitio público entran con el{' '}
          <strong className="text-ad-text">código del ticket</strong> (o comprobante) para ver solo su expediente.
        </p>

        <form
          className="mt-8 space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            setError(null)
            if (!verifyAdminPassword(password)) {
              setError('Clave incorrecta.')
              return
            }
            setAdminSession()
            void navigate(from === '/entrar' ? '/' : from, { replace: true })
          }}
        >
          <div>
            <label className="block text-sm font-medium text-ad-muted" htmlFor="fn-admin-pw">
              Contraseña
            </label>
            <input
              id="fn-admin-pw"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-md border border-ad-border bg-ad-bg px-3 py-2 text-ad-text outline-none ring-ad-accent focus:ring-2"
              required
            />
          </div>
          {error ? <p className="text-sm text-red-400">{error}</p> : null}
          <button
            type="submit"
            className="w-full rounded-md bg-ad-accent py-2.5 font-semibold text-ad-bg hover:bg-ad-accent-hover"
          >
            Entrar
          </button>
        </form>
        {hint ? <p className="mt-6 text-xs leading-relaxed text-ad-muted">{hint}</p> : null}
      </div>
    </div>
  )
}
