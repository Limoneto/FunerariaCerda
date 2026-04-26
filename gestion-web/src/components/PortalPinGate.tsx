import { useId, useState, type ReactNode } from 'react'
import { PanelShell } from './PanelShell'
import {
  clearSessionPin,
  pinPortalCliente,
  sessionPinValid,
  setSessionPin,
  SESSION_CLIENTE_PIN,
} from '../lib/portalAuth'

const input =
  'mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-fn-ink outline-none ring-fn-gold focus:ring-2'

type Props = {
  children: ReactNode
}

const nav = [
  { to: '/', label: 'Inicio' },
  { to: '/cliente', label: 'Familias' },
  { to: '/empleado', label: 'Personal' },
  { to: '/admin', label: 'Admin' },
]

export function PortalPinGate({ children }: Props) {
  const formId = useId()
  const expectedPin = pinPortalCliente()

  const [unlocked, setUnlocked] = useState(() => sessionPinValid(SESSION_CLIENTE_PIN))
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)

  const titulo = 'Portal familias — acceso'
  const descripcion =
    'Solo quien tenga el PIN otorgado por la funeraria puede consultar datos vinculados a un CUIL.'

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (expectedPin === null) {
      setError('Este portal no está configurado para acceso público.')
      return
    }
    if (pin.trim() !== expectedPin) {
      setError('PIN incorrecto.')
      return
    }
    setSessionPin(SESSION_CLIENTE_PIN)
    setUnlocked(true)
    setPin('')
  }

  const salir = () => {
    clearSessionPin(SESSION_CLIENTE_PIN)
    setUnlocked(false)
  }

  if (expectedPin === null) {
    return (
      <PanelShell titulo={titulo} descripcion={descripcion} nav={nav}>
        <div className="max-w-lg rounded-sm border border-fn-line bg-white/90 p-6 shadow-sm">
          <p className="text-sm text-fn-muted">
            Para publicar el sitio, definí la variable{' '}
            <code className="rounded bg-fn-line/80 px-1 font-mono text-xs">VITE_CLIENTE_PIN</code> en el archivo{' '}
            <code className="rounded bg-fn-line/80 px-1 font-mono text-xs">.env</code> (no la subas a internet).
            Copiá el ejemplo desde <code className="font-mono text-xs">.env.example</code>.
          </p>
        </div>
      </PanelShell>
    )
  }

  if (!unlocked) {
    return (
      <PanelShell titulo={titulo} descripcion={descripcion} nav={nav}>
        <form
          className="mx-auto max-w-sm space-y-4 rounded-sm border border-fn-line bg-white/90 p-6 shadow-sm"
          onSubmit={submit}
        >
          <h2 className="font-serif text-xl font-semibold text-fn-deep">PIN de acceso</h2>
          {import.meta.env.DEV ? (
            <p className="text-xs text-fn-muted">
              Modo desarrollo: si no hay <code className="font-mono">.env</code>, el PIN por defecto es{' '}
              <strong className="text-fn-ink">cerda-cliente</strong>.
            </p>
          ) : null}
          <div>
            <label className="text-sm font-medium" htmlFor={`${formId}-pin`}>
              Ingresá el PIN
            </label>
            <input
              id={`${formId}-pin`}
              type="password"
              autoComplete="current-password"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value)
                setError(null)
              }}
              className={input}
            />
          </div>
          {error ? (
            <p className="text-sm text-red-800" role="alert">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            className="w-full rounded-sm bg-fn-deep py-2.5 font-semibold text-fn-paper hover:bg-fn-accent"
          >
            Continuar
          </button>
        </form>
      </PanelShell>
    )
  }

  return (
    <>
      <div className="border-b border-fn-line bg-fn-paper/95 px-4 py-2 text-center text-sm text-fn-muted">
        Acceso restringido con PIN.{' '}
        <button
          type="button"
          className="font-medium text-fn-deep underline-offset-2 hover:underline"
          onClick={salir}
        >
          Cerrar sesión
        </button>
      </div>
      {children}
    </>
  )
}
