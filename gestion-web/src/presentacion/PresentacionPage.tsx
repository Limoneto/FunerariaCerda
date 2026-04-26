import { useId, useState } from 'react'
import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { funerariaPanelEntrarUrl } from '../lib/panelUrl'
import { BrandLogo } from '../components/BrandLogo'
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

      <header className="sticky top-0 z-40 border-b border-fn-gold/20 bg-[linear-gradient(90deg,#080706_0%,#0e0c0a_50%,#14110d_100%)] backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-3 rounded-sm outline-none ring-fn-gold focus-visible:ring-2"
          >
            <BrandLogo size="sm" tone="dark" showSubtitle={false} />
            <span className="sr-only">
              {SITE.brandPublicName} — {SITE.tagline}
            </span>
          </Link>
          <nav className="flex flex-wrap items-center gap-3 text-sm font-medium text-fn-paper/85 sm:gap-5">
            <a className="transition-colors hover:text-fn-gold" href="#servicios" onClick={scrollToId('servicios')}>
              Servicios
            </a>
            <a className="transition-colors hover:text-fn-gold" href="#nosotros" onClick={scrollToId('nosotros')}>
              Nosotros
            </a>
            <a
              className="hidden transition-colors hover:text-fn-gold sm:inline"
              href="#contacto"
              onClick={scrollToId('contacto')}
            >
              Contacto
            </a>
            <Link className="transition-colors hover:text-fn-gold" to="/cliente">
              Familias
            </Link>
            <a
              className="rounded-sm border border-fn-gold/50 bg-fn-deep px-3 py-1.5 text-fn-paper transition-colors hover:bg-fn-gold hover:text-fn-deep"
              href={`tel:${SITE.phoneTel}`}
            >
              Llamar
            </a>
          </nav>
        </div>
      </header>

      <main id="contenido">
        <section className="cerda-hero border-b border-fn-gold/20 px-4 py-20 text-fn-paper sm:px-6 sm:py-24" aria-labelledby="hero-title">
          <div className="relative z-10 mx-auto max-w-3xl text-center">
            <p className="text-sm font-medium uppercase tracking-[0.15em] text-fn-gold/95">
              {SITE.brandPublicName}
            </p>
            <p className="mt-4 inline-block rounded-sm border border-fn-gold/40 bg-black/25 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-fn-gold">
              Guardia y atención 24 hs
            </p>
            <h1
              id="hero-title"
              className="mt-4 font-serif text-3xl font-semibold leading-tight sm:text-5xl"
            >
              {SITE.tagline}
            </h1>
            <p className="mt-4 text-lg text-fn-paper/90 sm:text-xl">
              {SITE.headlineServices}
            </p>
            <p className="mt-5 text-base text-fn-paper/80 sm:text-lg">
              {SITE.regionLine}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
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
              Servicio funerario claro y humano, con respuestas concretas.
            </p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SERVICES.slice(0, 3).map((s) => (
                <li
                  key={s.title}
                  className="rounded-sm border border-fn-line bg-white p-5 shadow-sm"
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
              <strong className="font-medium text-fn-ink">{SITE.brandPublicName}</strong> ({SITE.legalName} en
              documentación y comunicados) ofrece cementerio y servicios funerarios en{' '}
              <strong className="font-medium text-fn-ink">Puerto Deseado, Santa Cruz</strong>. Priorizamos el
              respeto, la claridad y el acompañamiento en momentos difíciles.
            </p>
            <p className="mt-5 border-t border-fn-line pt-5 text-sm uppercase tracking-[0.12em] text-fn-accent">
              Servicio serio, discreto y respetuoso.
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
              <strong className="text-fn-ink">Consultas al {SITE.phoneDisplay}.</strong> Contacto directo por{' '}
              <a className="font-medium text-fn-deep underline" href={SITE.whatsappChatUrl} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>{' '}
              y redes oficiales. Ubicación:{' '}
              <a
                className="font-medium text-fn-deep underline"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                mapa
              </a>
              . El formulario de abajo es de contacto preliminar (te responde nuestro equipo).
            </p>

            {sent ? (
              <p
                className="mt-8 rounded-sm border border-fn-line bg-white/80 p-6 text-fn-muted"
                role="status"
              >
                Gracias por escribirnos. Nuestro equipo de atención se pondrá en contacto a la brevedad.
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
                    Correo (opcional)
                  </label>
                  <input
                    id={`${formId}-email`}
                    name="email"
                    type="email"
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
          <div className="flex items-start gap-4">
            <BrandLogo size="sm" tone="dark" showSubtitle={false} />
            <div>
              <p className="font-serif text-lg font-semibold text-fn-paper">{SITE.brandPublicName}</p>
              <p className="mt-0.5 text-sm text-fn-paper/75">{SITE.legalName}</p>
              <p className="mt-1 text-fn-paper/90">{SITE.address}</p>
            </div>
          </div>
          <div className="flex flex-col gap-1 sm:text-right">
            <a className="hover:text-fn-paper" href={`tel:${SITE.phoneTel}`}>
              Tel. {SITE.phoneDisplay}
            </a>
            <a className="hover:text-fn-paper" href={SITE.whatsappChatUrl} target="_blank" rel="noopener noreferrer">
              WhatsApp (consultas)
            </a>
            <a className="hover:text-fn-paper" href={SITE.whatsappChannelUrl} target="_blank" rel="noopener noreferrer">
              Canal WhatsApp
            </a>
            <a
              className="hover:text-fn-paper"
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram · @funeraria_cerda
            </a>
            <a className="hover:text-fn-paper" href={SITE.facebookUrl} target="_blank" rel="noopener noreferrer">
              Facebook
            </a>
            {panelEntrar ? (
              <a
                className="mt-2 text-xs text-fn-paper/60 underline-offset-2 hover:text-fn-paper hover:underline"
                href={panelEntrar}
                target="_blank"
                rel="noopener noreferrer"
              >
                Acceso personal (app)
              </a>
            ) : (
              <Link
                className="mt-2 text-xs text-fn-paper/60 underline-offset-2 hover:text-fn-paper hover:underline"
                to="/empleado"
              >
                Acceso personal (configurar URL)
              </Link>
            )}
            <Link
              className="text-xs text-fn-paper/60 underline-offset-2 hover:text-fn-paper hover:underline"
              to="/admin"
            >
              Administración (app)
            </Link>
          </div>
        </div>
        <p className="mx-auto mt-8 max-w-5xl text-xs text-fn-paper/50">
          Funeraria Cerda · Puerto Deseado. Atención 24 h.
        </p>
      </footer>
    </div>
  )
}
