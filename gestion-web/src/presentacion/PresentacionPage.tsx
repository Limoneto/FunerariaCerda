import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { BrandLogo } from '../components/BrandLogo'
import { SERVICES, SITE } from './site'

const [fotoSala] = Object.values(import.meta.glob<string>(
  './media/sala-velatoria.{jpg,jpeg,png,webp,avif}',
  { eager: true, import: 'default', query: '?url' },
))
const comoLlegar = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(SITE.mapQuery)}`

/** Evita pisar el hash de React Router (`#/ruta`) al usar anclas internas. */
function scrollToId(id: string) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

export function PresentacionPage() {
  return (
    <div className="min-h-screen bg-fn-paper text-fn-ink">
      <a
        href="#contenido"
        onClick={scrollToId('contenido')}
        className="focus:bg-fn-deep focus:text-fn-paper sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:px-3 focus:py-2"
      >
        Ir al contenido
      </a>

      <header className="sticky top-0 z-40 border-b border-fn-line/70 bg-[#fcf9f3]">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
          <Link to="/" className="shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fn-gold-muted">
            <BrandLogo size="sm" tone="light" showSubtitle={false} />
          </Link>
          <nav aria-label="Principal" className="flex items-center gap-5 text-sm font-semibold text-fn-deep">
            <a className="hidden hover:underline sm:inline" href="#servicios" onClick={scrollToId('servicios')}>
              Servicios
            </a>
            <a className="hidden hover:underline sm:inline" href="#contacto" onClick={scrollToId('contacto')}>
              Contacto
            </a>
            <a className="hidden hover:underline md:inline" href="#como-llegar" onClick={scrollToId('como-llegar')}>
              Cómo llegar
            </a>
            <Link className="inline-flex min-h-11 items-center rounded-sm px-1 underline-offset-4 hover:underline" to="/cliente">
              <span className="sm:hidden">Familias</span>
              <span className="hidden sm:inline">Portal de familias</span>
            </Link>
          </nav>
        </div>
      </header>

      <main id="contenido" tabIndex={-1}>
        <section className="border-b border-fn-line/70 bg-[#faf7f0]" aria-labelledby="hero-title">
          <div className={`mx-auto grid max-w-6xl items-center gap-8 px-5 pt-10 pb-8 sm:px-8 sm:py-14 lg:gap-14 lg:py-20 ${fotoSala ? 'lg:grid-cols-[0.95fr_1.05fr]' : ''}`}>
            <div>
              <p className="flex items-center gap-2.5 text-sm font-semibold text-[#66502c]">
                <span className="size-2 shrink-0 rounded-full bg-fn-gold" aria-hidden="true" />
                Atención las 24 horas
              </p>
              <h1 id="hero-title" className="mt-4 max-w-2xl font-serif text-[clamp(2.25rem,7vw,3.6rem)] leading-[1.10] font-semibold tracking-[-0.025em] text-fn-deep">
                Servicios funerarios en Puerto Deseado
              </h1>
              <p className="mt-4 max-w-md text-base leading-relaxed text-[#54534d] sm:text-lg">
                {SITE.headlineServices}.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:max-w-md sm:gap-3">
                <a
                  className="inline-flex min-h-13 items-center justify-center rounded-lg bg-fn-deep px-2.5 text-center text-sm font-semibold text-white hover:bg-[#26313b] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-fn-gold-muted sm:text-base"
                  href={`tel:${SITE.phoneTel}`}
                >
                  Llamar ahora
                </a>
                <a
                  className="inline-flex min-h-13 items-center justify-center rounded-lg border border-[#657b65] bg-[#f0f4eb] px-2.5 text-center text-sm font-semibold text-[#1e4c35] hover:bg-[#e4ede0] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#3f6349] sm:text-base"
                  href={SITE.whatsappChatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
              </div>
            </div>

            {fotoSala ? (
              <img src={fotoSala} alt="Sala velatoria de Funeraria Cerdá, Puerto Deseado"
                className="block aspect-[4/3] w-full rounded-xl border border-fn-line object-cover"
                fetchPriority="high" />
            ) : null}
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
              <strong className="font-medium text-fn-ink">{SITE.brandPublicName}</strong> ofrece cementerio y servicios funerarios en{' '}
              <strong className="font-medium text-fn-ink">Puerto Deseado, Santa Cruz</strong>. Priorizamos el
              respeto, la claridad y el acompañamiento en momentos difíciles.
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
              y redes oficiales. Si ya tenés una cuenta, podés enviar una solicitud desde el portal familiar.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link to="/cliente" className="inline-flex rounded-sm bg-fn-deep px-5 py-3 font-semibold text-fn-paper">
                Abrir portal familiar
              </Link>
              <a
                className="inline-flex min-h-11 items-center px-2 font-medium text-fn-deep underline underline-offset-2"
                href="#como-llegar"
                onClick={scrollToId('como-llegar')}
              >
                Cómo llegar
              </a>
            </div>
          </div>
        </section>

        <section id="como-llegar" aria-labelledby="ubicacion-title"
          className="scroll-mt-24 border-t border-fn-line bg-[#faf7f0] px-5 py-12 sm:px-8 sm:py-16">
          <div className="mx-auto grid max-w-5xl items-start gap-6 md:grid-cols-[0.7fr_1.3fr] md:gap-12">
            <div>
              <h2 id="ubicacion-title" className="font-serif text-3xl font-semibold text-fn-deep sm:text-4xl">Cómo llegar</h2>
              <p className="mt-3 text-fn-muted">{SITE.address}</p>
              <a href={comoLlegar} target="_blank" rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-11 items-center rounded-sm font-semibold text-fn-deep underline underline-offset-4">
                Abrir indicaciones en Google Maps
              </a>
            </div>
            <figure className="min-w-0">
              <div className="overflow-hidden rounded-xl border border-fn-line bg-fn-paper">
                <iframe
                  src={SITE.streetViewEmbedUrl}
                  title="Vista de calle de Funeraria Cerdá en Belgrano 455"
                  className="block aspect-[4/3] w-full border-0"
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
              <figcaption className="mt-2 text-sm text-fn-muted">Google Street View, junio de 2024</figcaption>
            </figure>
          </div>
        </section>
      </main>

      <footer className="border-t border-fn-line bg-fn-deep px-4 py-10 text-sm text-fn-paper/80 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <BrandLogo size="sm" tone="dark" showSubtitle={false} />
            <div>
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
          </div>
        </div>
        <p className="mx-auto mt-8 max-w-5xl text-xs text-fn-paper/50">
          {SITE.brandPublicName} · Puerto Deseado. Atención 24 h.
        </p>
      </footer>
    </div>
  )
}
