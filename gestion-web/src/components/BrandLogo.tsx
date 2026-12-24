import { SITE, SITE_LOGO_SRC } from '../presentacion/site'

type Props = {
  size?: 'sm' | 'md'
  tone?: 'dark' | 'light'
  showSubtitle?: boolean
}

export function BrandLogo({ size = 'md', tone = 'dark', showSubtitle = true }: Props) {
  const markSize = size === 'sm' ? 'size-9 sm:size-10' : 'size-12'
  const titleSize = size === 'sm' ? 'text-base sm:text-lg' : 'text-xl'
  const titleColor = tone === 'dark' ? 'text-fn-paper' : 'text-fn-deep'
  const subtitleColor = tone === 'dark' ? 'text-fn-paper/75' : 'text-fn-muted'

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className={`relative shrink-0 overflow-hidden rounded-full bg-[#faf7ef] ring-1 ring-fn-gold/35 ${markSize}`}
      >
        {/* El recorte usa la paloma del logo original, sin el fondo de la gráfica impresa. */}
        <img
          src={SITE_LOGO_SRC}
          alt=""
          width={838}
          height={836}
          className="absolute -top-[79%] left-1/2 h-auto w-[350%] max-w-none -translate-x-1/2 mix-blend-multiply"
          decoding="async"
        />
      </span>
      <span className="flex flex-col gap-0.5">
        <span className={`font-serif font-semibold leading-tight ${titleSize} ${titleColor}`}>
          {SITE.brandPublicName}
        </span>
        {showSubtitle ? (
          <span className={`text-[10px] leading-tight ${subtitleColor}`}>
            {SITE.regionLine}
          </span>
        ) : null}
      </span>
    </span>
  )
}
