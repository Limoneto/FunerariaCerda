import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode }

type State = { error: Error | null }

export class RootErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-fn-paper px-4 py-16 text-fn-ink">
          <div className="mx-auto max-w-lg rounded-sm border border-fn-line bg-white p-6 shadow-sm">
            <h1 className="font-serif text-2xl font-semibold text-fn-deep">Algo falló</h1>
            <p className="mt-3 text-sm text-fn-muted">
              La aplicación encontró un error al renderizar. Probá recargar la página. Si abrís los archivos
              desde el disco, usá <code className="rounded bg-fn-line/80 px-1">npm run dev</code> o{' '}
              <code className="rounded bg-fn-line/80 px-1">npm run preview</code> en la carpeta del proyecto.
            </p>
            <pre className="mt-4 max-h-40 overflow-auto rounded-sm bg-fn-deep/5 p-3 font-mono text-xs text-fn-muted">
              {this.state.error.message}
            </pre>
            <button
              type="button"
              className="mt-6 rounded-sm bg-fn-deep px-4 py-2 text-sm font-semibold text-fn-paper hover:bg-fn-accent"
              onClick={() => window.location.reload()}
            >
              Recargar
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
