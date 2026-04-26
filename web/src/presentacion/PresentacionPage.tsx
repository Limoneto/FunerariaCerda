import { useId, useState } from 'react'
import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { funerariaPanelEntrarUrl } from '../lib/panelUrl'
import { SERVICES, SITE } from './site'

/** Evita pisar el hash de React Router (`#/ruta`) al usar anclas internas. */
function scrollToId(id: string) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

export function PresentacionPage() {
  const formId = useId()
  const [sent, setSent] = useState(false)
  const panelEntrar = funerariaPanelEntrarUrl()

  return (
    <div className="min-h-screen bg-fn-paper text-fn-ink">
      <a
        href="#contenido"
        onClick={scrollToId('contenido')}
        className="focus:bg-fn-deep focus:text-fn-paper sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:px-3 focus:py-2"
      >
        Ir al contenido
      </a>

      <header className="sticky top-0 z-40 border-b border-fn-line/80 bg-fn-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <p className="font-serif text-xl font-semibold tracking-tight text-fn-deep sm:text-2xl">
            <Link to="/" className="hover:text-fn-accent">
              {SITE.name}
            </Link>
          </p>
          <nav className="flex flex-wrap items-center gap-3 text-sm font-medium text-fn-muted sm:gap-5">
            <a className="hover:text-fn-ink" href="#servicios" onClick={scrollToId('servicios')}>
              Servicios
            </a>
            <a className="hover:text-fn-ink" href="#nosotros" onClick={scrollToId('nosotros')}>
              Nosotros
            </a>
            <a
              className="hidden hover:text-fn-ink sm:inline"
              href="#contacto"
              onClick={scrollToId('contacto')}
            >
              Contacto
            </a>
            <Link className="hover:text-fn-ink" to="/cliente">
              Familias
            </Link>
            <Link className="hover:text-fn-ink" to="/empleado">
              Personal
            </Link>
            <Link className="hover:text-fn-ink" to="/admin">
              Admin
            </Link>
            <a
              className="rounded-sm border border-fn-line bg-fn-deep px-3 py-1.5 text-fn-paper hover:bg-fn-accent"
              href={`tel:${SITE.phoneTel}`}
            >
              Llamar
            </a>
          </nav>
        </div>
      </header>

      <main id="contenido">
        <section
          className="border-b border-fn-line bg-fn-deep px-4 py-20 text-fn-paper sm:px-6 sm:py-28"
          aria-labelledby="hero-title"
        >
          <div className="mx-auto max-w-3xl text-center">
            <h1
              id="hero-title"
              className="font-serif text-4xl font-semibold leading-tight sm:text-5xl"
            >
              Acompañamos con respeto y serenidad
            </h1>
            <p className="mt-6 text-lg text-fn-paper/85 sm:text-xl">
              Servicios integrales para honrar la memoria de quien se fue y
              aliviar la carga de la familia en el momento del duelo.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:flex-wrap">
              <a
                className="inline-flex w-full items-center justify-center rounded-sm bg-fn-paper px-6 py-3 font-semibold text-fn-deep hover:bg-fn-line sm:w-auto"
                href={`tel:${SITE.phoneTel}`}
              >
                Atención 24 h · {SITE.phoneDisplay}
              </a>
              <a
                className="inline-flex w-full items-center justify-center rounded-sm border border-fn-paper/40 px-6 py-3 font-semibold text-fn-paper hover:border-fn-paper sm:w-auto"
                href="#contacto"
                onClick={scrollToId('contacto')}
              >
                Escribinos
              </a>
              <Link
                className="inline-flex w-full items-center justify-center rounded-sm border border-fn-paper/40 px-6 py-3 font-semibold text-fn-paper hover:border-fn-paper sm:w-auto"
                to="/cliente"
              >
                Portal familias
              </Link>
            </div>
          </div>
        </section>

        <section
          id="servicios"
          className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24"
          aria-labelledby="servicios-title"
        >
          <div className="mx-auto max-w-5xl">
            <h2
              id="servicios-title"
              className="font-serif text-3xl font-semibold text-fn-deep sm:text-4xl"
            >
              Servicios
            </h2>
            <p className="mt-3 max-w-2xl text-fn-muted">
              Podés personalizar la oferta según las necesidades de cada
              familia; estos son los pilares de nuestro trabajo cotidiano.
            </p>
            <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((s) => (
                <li
                  key={s.title}
                  className="rounded-sm border border-fn-line bg-white/60 p-6 shadow-sm"
                >
                  <h3 className="font-serif text-xl font-semibold text-fn-deep">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-fn-muted">
                    {s.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          id="nosotros"
          className="scroll-mt-24 border-t border-fn-line bg-white/40 px-4 py-16 sm:px-6 sm:py-24"
          aria-labelledby="nosotros-title"
        >
          <div className="mx-auto max-w-3xl text-center">
            <h2
              id="nosotros-title"
              className="font-serif text-3xl font-semibold text-fn-deep sm:text-4xl"
            >
              Quiénes somos
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-fn-muted">
              Somos un equipo con años de trayectoria en servicios funerarios.
              Entendemos que cada historia es única: por eso priorizamos la
              escucha, la transparencia en costos y los tiempos que la familia
              necesita, sin apuros ni presiones.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-fn-muted">
              Nuestra sede se encuentra en {SITE.address}. Coordinamos visitas
              previas cuando lo deseen.
            </p>
          </div>
        </section>

        <section
          id="contacto"
          className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24"
          aria-labelledby="contacto-title"
        >
          <div className="mx-auto max-w-xl">
            <h2
              id="contacto-title"
              className="font-serif text-3xl font-semibold text-fn-deep sm:text-4xl"
            >
              Contacto
            </h2>
            <p className="mt-3 text-fn-muted">
              Dejanos un mensaje; respondemos a la brevedad. Para urgencias,
              llamá al{' '}
              <a className="font-medium text-fn-deep underline" href={`tel:${SITE.phoneTel}`}>
                {SITE.phoneDisplay}
              </a>
              .
            </p>

            {sent ? (
              <p
                className="mt-8 rounded-sm border border-fn-line bg-white/80 p-6 text-fn-muted"
                role="status"
              >
                Gracias por escribirnos. Nos pondremos en contacto a la
                brevedad.
              </p>
            ) : (
              <form
                className="mt-8 space-y-5"
                onSubmit={(e) => {
                  e.preventDefault()
                  setSent(true)
                }}
              >
                <div>
                  <label className="block text-sm font-medium" htmlFor={`${formId}-name`}>
                    Nombre
                  </label>
                  <input
                    id={`${formId}-name`}
                    name="nombre"
                    required
                    autoComplete="name"
                    className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-fn-ink outline-none ring-fn-gold focus:ring-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium" htmlFor={`${formId}-email`}>
                    Correo
                  </label>
                  <input
                    id={`${formId}-email`}
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    className="mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-fn-ink outline-none ring-fn-gold focus:ring-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium" htmlFor={`${formId}-msg`}>
                    Mensaje
                  </label>
                  <textarea
                    id={`${formId}-msg`}
                    name="mensaje"
                    required
                    rows={4}
                    className="mt-1 w-full resize-y rounded-sm border border-fn-line bg-white px-3 py-2 text-fn-ink outline-none ring-fn-gold focus:ring-2"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-sm bg-fn-deep py-3 font-semibold text-fn-paper hover:bg-fn-accent sm:w-auto sm:px-10"
                >
                  Enviar
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-fn-line bg-fn-deep px-4 py-10 text-sm text-fn-paper/80 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-serif text-lg font-semibold text-fn-paper">
              {SITE.name}
            </p>
            <p className="mt-1">{SITE.address}</p>
          </div>
          <div className="flex flex-col gap-1 sm:text-right">
            <a className="hover:text-fn-paper" href={`tel:${SITE.phoneTel}`}>
              {SITE.phoneDisplay}
            </a>
            <a className="hover:text-fn-paper" href={`mailto:${SITE.email}`}>
              {SITE.email}
            </a>
            {panelEntrar ? (
              <a
                className="mt-2 text-xs text-fn-paper/60 underline-offset-2 hover:text-fn-paper hover:underline"
                href={panelEntrar}
              >
                Acceso personal
              </a>
            ) : null}
          </div>
        </div>
        <p className="mx-auto mt-8 max-w-5xl text-xs text-fn-paper/50">
          Textos y datos de ejemplo: reemplazá nombre, teléfono y dirección por
          los reales de la funeraria antes de publicar.
        </p>
      </footer>
    </div>
  )
}
