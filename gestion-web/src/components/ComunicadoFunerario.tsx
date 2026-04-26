import type { Fallecido, Muerte } from '../data/types'
import { SITE_LOGO_SRC } from '../presentacion/site'
import {
  TEXTO_CONDOLENCIAS,
  añosNacimientoMuerte,
  edadAlFallecimiento,
  lineaFechaFallecimiento,
  lineaVelatorio,
  nombreCompletoMayus,
} from '../lib/comunicadoFunerario'

type Props = {
  fallecido: Fallecido
  muerte: Muerte
}

/** Comunicado fúnebre estilo Funeraria Cerda (impresión A4 aprox.). */
export function ComunicadoFunerario({ fallecido, muerte }: Props) {
  const nombre = nombreCompletoMayus(fallecido)
  const lineaFecha = lineaFechaFallecimiento(muerte.fecha_hora)
  const edad = edadAlFallecimiento(fallecido.fecha_nac, muerte.fecha_hora)
  const vel = lineaVelatorio(muerte)
  const { nac, fall } = añosNacimientoMuerte(fallecido, muerte)
  return (
    <article
      id="comunicado-flyout"
      className="comunicado-root relative mx-auto box-border max-w-[210mm] bg-[#fdfbf7] px-8 pb-10 pt-8 text-[#4a4a4a] shadow-lg print:shadow-none print:max-w-none"
      aria-label="Comunicado fúnebre"
    >
      {/* Ornamentos esquinas (sutiles) */}
      <div
        className="pointer-events-none absolute right-0 top-0 h-40 w-40 opacity-[0.12]"
        style={{
          background:
            'radial-gradient(circle at 100% 0%, #8a8a8a 0%, transparent 70%)',
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute bottom-0 right-0 h-48 w-48 opacity-[0.1]"
        style={{
          background:
            'radial-gradient(circle at 100% 100%, #8a8a8a 0%, transparent 65%)',
        }}
        aria-hidden
      />

      <header className="relative z-[1] flex flex-col items-center gap-6 border-b border-[#c5a059]/35 pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col items-center sm:items-start">
          <img
            src={SITE_LOGO_SRC}
            alt="Funeraria Cerda"
            className="h-16 w-auto max-w-[200px] object-contain object-left sm:h-[4.5rem]"
            width={200}
            height={90}
          />
        </div>
        <h1 className="font-sans text-center text-lg font-bold tracking-[0.12em] text-[#4a4a4a] sm:text-right sm:text-xl">
          COMUNICADO FÚNEBRE
        </h1>
      </header>

      <div className="relative z-[1] mt-8 grid gap-8 sm:grid-cols-[1fr_min(200px,32%)] sm:items-start">
        <div className="space-y-5 font-sans text-sm leading-relaxed sm:text-base">
          <p className="text-[#4a4a4a]">
            en el día de la fecha lamentamos informar el fallecimiento{' '}
            {muerte.tratamiento === 'Sra.' ? 'de la Sra.' : 'del Sr.'}
          </p>
          <p className="font-sans text-2xl font-bold leading-tight tracking-wide text-[#c5a059] sm:text-3xl">
            {nombre}
          </p>
          <p className="text-sm font-semibold uppercase tracking-wide text-[#4a4a4a] sm:text-base">
            {lineaFecha} A SUS {edad} AÑOS.
          </p>
          <p className="text-sm font-semibold uppercase leading-snug tracking-wide text-[#4a4a4a] sm:text-base">
            {vel}
          </p>
        </div>

        <div className="mx-auto flex w-full max-w-[220px] flex-col items-center sm:mx-0 sm:max-w-none">
          <div
            className="overflow-hidden rounded-lg border-2 border-[#c5a059] bg-white shadow-sm"
            style={{ aspectRatio: '3 / 4' }}
          >
            {muerte.fotoFallecidoDataUrl ? (
              <img
                src={muerte.fotoFallecidoDataUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[200px] w-full items-center justify-center bg-[#ece8e0] px-2 text-center text-xs font-medium uppercase tracking-wide text-[#6a6a6a]">
                Foto (opcional)
              </div>
            )}
          </div>
          <p className="mt-3 font-sans text-sm font-semibold tracking-wide text-[#4a4a4a]">
            {nac} — {fall}
          </p>
        </div>
      </div>

      <footer className="relative z-[1] mt-10 border-t border-[#c5a059]/25 pt-8">
        <p className="text-center font-sans text-xs font-bold uppercase leading-relaxed tracking-wide text-[#4a4a4a] sm:text-sm">
          {TEXTO_CONDOLENCIAS}
        </p>
        <p className="mt-8 text-center font-serif text-2xl font-semibold tracking-[0.2em] text-[#c5a059]">
          Q.E.P.D.
        </p>
        <div className="mt-4 flex justify-center text-[#1a1a1a]" aria-hidden>
          <svg width="48" height="64" viewBox="0 0 48 64" fill="currentColor">
            <path d="M24 2c-4 8-10 18-12 30-1 8 2 16 12 22 10-6 13-14 12-22-2-12-8-22-12-30zm0 8c3 6 6 14 7 22 0 5-1 10-7 14-6-4-7-9-7-14 1-8 4-16 7-22z" />
          </svg>
        </div>
      </footer>
    </article>
  )
}
