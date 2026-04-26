import { SITE } from '../presentacion/site'

const STORAGE_KEY = 'funeraria_anuncio_html_template_v1'

export const DEFAULT_ANUNCIO_TEMPLATE = `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Anuncio fúnebre</title>
  <style>
    body { margin: 0; background: #f8f5ef; font-family: Georgia, serif; color: #2f2a22; }
    .wrap { max-width: 780px; margin: 20px auto; background: #fffdf9; border: 1px solid #d8ccb5; padding: 24px; }
    .kicker { text-transform: uppercase; letter-spacing: .16em; font-size: 12px; color: #8d7443; text-align: center; }
    h1 { margin: 8px 0 4px; text-align: center; font-size: 34px; font-weight: 600; color: #25201a; }
    .sub { text-align: center; color: #615548; margin: 0 0 18px; }
    .line { height: 1px; background: #d8ccb5; margin: 12px 0 18px; }
    .msg { text-align: center; line-height: 1.6; font-size: 16px; }
    .muted { margin-top: 20px; text-align: center; color: #6f665a; font-size: 14px; }
  </style>
</head>
<body>
  <article class="wrap">
    <p class="kicker">{{FUNERARIA_NOMBRE}}</p>
    <h1>{{NOMBRE_COMPLETO}}</h1>
    <p class="sub">Q.E.P.D.</p>
    <div class="line"></div>
    <p class="msg">{{MENSAJE}}</p>
    <p class="muted">Fecha de anuncio: {{FECHA}}</p>
    <p class="muted">Contacto familiar: {{CONTACTO}}</p>
  </article>
</body>
</html>`

export type AnuncioData = {
  nombre: string
  apellido: string
  fecha: string
  contacto: string
}

export type AnuncioTemplateConfig = {
  code: string
  html: string
}

export const ANUNCIO_VARIABLES_DICCIONARIO = [
  { key: '{{PLANTILLA_CODIGO}}', descripcion: 'Código interno de la plantilla', ejemplo: 'ANUNCIO-CERDA-V1' },
  { key: '{{FUNERARIA_NOMBRE}}', descripcion: 'Nombre de la funeraria', ejemplo: 'Funeraria Cerda' },
  { key: '{{NOMBRE_FALLECIDO}}', descripcion: 'Nombre del fallecido', ejemplo: 'María' },
  { key: '{{APELLIDO_FALLECIDO}}', descripcion: 'Apellido del fallecido', ejemplo: 'Pérez' },
  { key: '{{NOMBRE_COMPLETO}}', descripcion: 'Nombre + apellido', ejemplo: 'María Pérez' },
  { key: '{{FECHA}}', descripcion: 'Fecha del anuncio', ejemplo: '25/04/2026' },
  { key: '{{CONTACTO}}', descripcion: 'Teléfono/contacto', ejemplo: '297 425-3797' },
  { key: '{{MENSAJE}}', descripcion: 'Texto principal del anuncio', ejemplo: 'Con profundo pesar...' },
] as const

const DEFAULT_TEMPLATE_CODE = 'ANUNCIO-CERDA-V1'

function parseStoredConfig(raw: string | null): AnuncioTemplateConfig | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<AnuncioTemplateConfig>
    if (typeof parsed.html === 'string') {
      return {
        code: parsed.code?.trim() || DEFAULT_TEMPLATE_CODE,
        html: parsed.html,
      }
    }
    return null
  } catch {
    // Backward compatibility: storage viejo era string HTML plano.
    if (raw.trim().startsWith('<')) {
      return {
        code: DEFAULT_TEMPLATE_CODE,
        html: raw,
      }
    }
    return null
  }
}

export function getAnuncioTemplateConfig(): AnuncioTemplateConfig {
  const parsed = parseStoredConfig(localStorage.getItem(STORAGE_KEY))
  if (parsed) return parsed
  return { code: DEFAULT_TEMPLATE_CODE, html: DEFAULT_ANUNCIO_TEMPLATE }
}

export function getAnuncioTemplateHtml(): string {
  return getAnuncioTemplateConfig().html
}

export function setAnuncioTemplateHtml(html: string): void {
  const prev = getAnuncioTemplateConfig()
  setAnuncioTemplateConfig({ code: prev.code, html })
}

export function setAnuncioTemplateConfig(config: AnuncioTemplateConfig): void {
  const payload: AnuncioTemplateConfig = {
    code: config.code.trim() || DEFAULT_TEMPLATE_CODE,
    html: config.html.trim() || DEFAULT_ANUNCIO_TEMPLATE,
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
}

export function renderAnuncioHtml(data: AnuncioData, templateHtml?: string): string {
  const cfg = getAnuncioTemplateConfig()
  const full = `${data.nombre} ${data.apellido}`.trim()
  const mensaje = `Con profundo pesar comunicamos el fallecimiento de ${full}. Acompañamos a su familia y seres queridos en este momento de dolor.`
  return (templateHtml?.trim() || getAnuncioTemplateHtml())
    .replaceAll('{{PLANTILLA_CODIGO}}', cfg.code)
    .replaceAll('{{FUNERARIA_NOMBRE}}', SITE.brandPublicName)
    .replaceAll('{{NOMBRE_FALLECIDO}}', data.nombre)
    .replaceAll('{{APELLIDO_FALLECIDO}}', data.apellido)
    .replaceAll('{{NOMBRE_COMPLETO}}', full)
    .replaceAll('{{FECHA}}', data.fecha)
    .replaceAll('{{CONTACTO}}', data.contacto)
    .replaceAll('{{MENSAJE}}', mensaje)
}
