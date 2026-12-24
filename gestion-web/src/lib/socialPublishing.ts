import type { LeadFamiliar } from '../data/types'
import { SITE } from '../presentacion/site'

export function buildLeadPostText(lead: LeadFamiliar): string {
  const nombreCompleto = `${lead.fallecidoNombre} ${lead.fallecidoApellido}`.trim()
  const base = `Con profundo pesar comunicamos el fallecimiento de ${nombreCompleto}. Acompañamos a su familia y seres queridos en este momento de dolor.`
  const cierre = `${SITE.brandPublicName} · ${SITE.regionLine}. Consultas: ${SITE.phoneDisplay}.`
  return `${base}\n\n${cierre}`
}
