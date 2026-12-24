/** Logo en `public/logo-cerda.png` (respeta `base` de Vite en build). */
export const SITE_LOGO_SRC = `${import.meta.env.BASE_URL}logo-cerda.png`

/** Nombre público alineado al perfil de Instagram (@funeraria_cerda). */
export const BRAND_PUBLIC_NAME = 'Funeraria Cerdá'

export const BRAND_PILLARS = ['Velatorios', 'Cremación', 'Cementerio'] as const

export const SITE = {
  name: 'Funeraria Cerda',
  /** Razón social en logo y comunicados impresos */
  legalName: 'Funeraria Cerda',
  /** Marca digital (redes) */
  brandPublicName: BRAND_PUBLIC_NAME,
  instagramHandle: '@funeraria_cerda',
  tagline: 'Acompañamiento funerario con respeto y calidez',
  headlineServices: 'Velatorios, cremación y ceremonias de despedida',
  regionLine: 'Puerto Deseado · Santa Cruz',
  phoneDisplay: '297 425-3797',
  phoneTel: '+542974253797',
  whatsappChatUrl: 'https://wa.me/5492974253797',
  whatsappChannelUrl: 'https://whatsapp.com/channel/0029VbBbdvCCHDys4hw3Bh0i',
  address: 'Belgrano 455, Puerto Deseado, Santa Cruz',
  mapQuery: 'Cerdá Servicios Sociales, Belgrano 455, Puerto Deseado, Santa Cruz',
  streetViewEmbedUrl: 'https://www.google.com/maps/embed?pb=!4v1798130215017!6m8!1m7!1srGIbhIxJWnvQR9XO568erg!2m2!1d-47.75323557583538!2d-65.89625854832774!3f295.75616!4f0!5f0.7820865974627469',
  instagramUrl: 'https://www.instagram.com/funeraria_cerda/',
  facebookUrl: 'https://www.facebook.com/people/funeraria_cerda/100078919116543/',
} as const

export const SERVICES = [
  {
    title: 'Cementerio',
    text: 'Gestión de inhumación y acompañamiento en la despedida.',
  },
  {
    title: 'Velatorios',
    text: 'Velatorio en sala y coordinación integral del servicio.',
  },
  {
    title: 'Cremación',
    text: 'Cremación y asesoramiento para ceremonia y disposición final.',
  },
  {
    title: 'Preparación y cuidado',
    text: 'Preparación y cuidado profesional con trato respetuoso.',
  },
  {
    title: 'Traslados y documentación',
    text: 'Traslados y ayuda con documentación principal.',
  },
  {
    title: 'Redes y consultas',
    text: 'Consultas directas por teléfono y WhatsApp.',
  },
] as const
