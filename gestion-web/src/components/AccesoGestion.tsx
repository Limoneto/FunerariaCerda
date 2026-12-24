import { useState, type FormEvent, type ReactNode } from 'react'
import { useGestion, type Role } from '../data/GestionContext'
import { PanelShell } from './PanelShell'

const labels: Record<Role, string> = { familia: 'Portal familiar', empleado: 'Personal', admin: 'Administración' }
const navPublica = [{ to: '/', label: 'Inicio' }, { to: '/cliente', label: 'Familias' }]
const navGestion = [{ to: '/', label: 'Gestión' }]

export function AccesoGestion({ role, children }: { role: Role; children: ReactNode }) {
  const { session, sessionError, dataError, actionError, ready, login, logout } = useGestion()
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    setError('')
    setPending(true)
    try {
      await login(String(values.get('usuario')), String(values.get('clave')))
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'No se pudo iniciar sesión.')
    } finally {
      setPending(false)
    }
  }

  if (session?.role === role && ready) {
    return (
      <>
        <div className="flex flex-wrap items-center justify-end gap-3 border-b border-fn-line bg-fn-cream px-5 py-2 text-sm">
          <span>Sesión de {labels[role].toLowerCase()}</span>
          <button type="button" onClick={() => void logout()} className="font-semibold underline">Cerrar sesión</button>
        </div>
        {dataError || actionError ? (
          <p role="alert" className="border-b border-red-200 bg-red-50 px-5 py-3 text-red-900">{actionError || dataError}</p>
        ) : null}
        {children}
      </>
    )
  }

  return (
    <PanelShell titulo={labels[role]} nav={role === 'familia' ? navPublica : navGestion}>
      <section className="mx-auto max-w-md space-y-4 rounded-sm border border-fn-line bg-white p-6">
        {sessionError || dataError || actionError ? <p role="alert">{sessionError || dataError || actionError}</p> : null}
        {!session && !sessionError ? <p role="status">Conectando…</p> : null}
        {session?.role === role && !dataError ? <p role="status">Cargando datos…</p> : null}
        {session?.role && session.role !== role ? (
          <>
            <p>Tu cuenta no tiene acceso a {labels[role].toLowerCase()}.</p>
            <button type="button" onClick={() => void logout()} className="font-semibold underline">Cerrar sesión</button>
          </>
        ) : null}
        {session && !session.role ? (
          <form className="flex flex-col gap-4" onSubmit={onSubmit}>
            {role === 'familia' ? <p>Ingresá con la cuenta que te asignó la funeraria.</p> : null}
            <label>Usuario
              <input name="usuario" autoComplete="username" required className="mt-1 block w-full border border-fn-line p-2" />
            </label>
            <label>Contraseña
              <input name="clave" type="password" autoComplete="current-password" required className="mt-1 block w-full border border-fn-line p-2" />
            </label>
            {error ? <p role="alert" className="text-red-800">{error}</p> : null}
            <button disabled={pending} className="rounded-sm bg-fn-deep p-2 font-semibold text-fn-paper">Ingresar</button>
          </form>
        ) : null}
      </section>
    </PanelShell>
  )
}
