import { SITE, SITE_LOGO_SRC } from '../presentacion/site'

type Props = {
  size?: 'sm' | 'md'
  tone?: 'dark' | 'light'
  showSubtitle?: boolean
}

/**
 * Lockup de marca construido desde cero usando el isotipo existente.
 * Mantiene la misma imagen base, pero con estética sobria para la web.
 */
export function BrandLogo({ size = 'md', tone = 'dark', showSubtitle = true }: Props) {
  const imageSize = size === 'sm' ? 'h-9 sm:h-10' : 'h-12 sm:h-14'
  const titleSize = size === 'sm' ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
  const subtitleSize = size === 'sm' ? 'text-[10px] sm:text-xs' : 'text-xs sm:text-sm'

  const frameClass =
    tone === 'dark'
      ? 'border-fn-gold/40 bg-black/45 ring-1 ring-fn-gold/20'
      : 'border-fn-gold/30 bg-fn-cream/70 ring-1 ring-fn-line/70'

  const titleClass = tone === 'dark' ? 'text-fn-paper' : 'text-fn-deep'
  const subtitleClass = tone === 'dark' ? 'text-fn-paper/70' : 'text-fn-muted'
  const imageFilterClass =
    tone === 'dark'
      ? 'grayscale brightness-[1.45] contrast-[0.9] sepia-[0.3]'
      : 'grayscale brightness-[0.55] contrast-[1.05] sepia-[0.35]'

  return (
    <span className="inline-flex items-center gap-3">
      <span className={`rounded-sm border px-2 py-1 shadow-sm ${frameClass}`}>
        <img
          src={SITE_LOGO_SRC}
          alt=""
          aria-hidden
          width={200}
          height={80}
          className={`${imageSize} w-auto object-contain object-left ${imageFilterClass}`}
          decoding="async"
        />
      </span>
      <span className="flex flex-col">
        <span className={`font-serif font-semibold uppercase tracking-[0.12em] ${titleSize} ${titleClass}`}>
          {SITE.brandPublicName}
        </span>
        {showSubtitle ? (
          <span className={`font-sans uppercase tracking-[0.08em] ${subtitleSize} ${subtitleClass}`}>
            Puerto Deseado · Santa Cruz
          </span>
        ) : null}
      </span>
    </span>
  )
}
