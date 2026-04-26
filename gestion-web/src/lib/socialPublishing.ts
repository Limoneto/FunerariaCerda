import type { LeadFamiliar } from '../data/types'
import { SITE } from '../presentacion/site'

const STORAGE_KEY = 'funeraria_social_config_v1'

export type SocialConfig = {
  facebookPageId: string
  instagramBusinessId: string
  accessToken: string
  defaultImageUrl: string
}

export const EMPTY_SOCIAL_CONFIG: SocialConfig = {
  facebookPageId: '',
  instagramBusinessId: '',
  accessToken: '',
  defaultImageUrl: '',
}

export function getSocialConfig(): SocialConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_SOCIAL_CONFIG
    const parsed = JSON.parse(raw) as Partial<SocialConfig>
    return {
      facebookPageId: parsed.facebookPageId ?? '',
      instagramBusinessId: parsed.instagramBusinessId ?? '',
      accessToken: parsed.accessToken ?? '',
      defaultImageUrl: parsed.defaultImageUrl ?? '',
    }
  } catch {
    return EMPTY_SOCIAL_CONFIG
  }
}

export function setSocialConfig(config: SocialConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
}

export function buildLeadPostText(lead: LeadFamiliar): string {
  const nombreCompleto = `${lead.fallecidoNombre} ${lead.fallecidoApellido}`.trim()
  const base = `Con profundo pesar comunicamos el fallecimiento de ${nombreCompleto}. Acompañamos a su familia y seres queridos en este momento de dolor.`
  const cierre = `${SITE.brandPublicName} · ${SITE.regionLine}. Consultas: ${SITE.phoneDisplay}.`
  return `${base}\n\n${cierre}`
}

export async function publishFacebookPageFeed(params: {
  pageId: string
  accessToken: string
  message: string
}): Promise<{ id: string }> {
  const body = new URLSearchParams()
  body.set('message', params.message)
  body.set('access_token', params.accessToken)
  const r = await fetch(`https://graph.facebook.com/v20.0/${params.pageId}/feed`, {
    method: 'POST',
    body,
  })
  const data = await r.json()
  if (!r.ok || data.error) {
    throw new Error(data?.error?.message ?? 'No se pudo publicar en Facebook')
  }
  return { id: data.id as string }
}

export async function publishInstagramBusiness(params: {
  igBusinessId: string
  accessToken: string
  caption: string
  imageUrl: string
}): Promise<{ id: string }> {
  const createBody = new URLSearchParams()
  createBody.set('image_url', params.imageUrl)
  createBody.set('caption', params.caption)
  createBody.set('access_token', params.accessToken)

  const create = await fetch(`https://graph.facebook.com/v20.0/${params.igBusinessId}/media`, {
    method: 'POST',
    body: createBody,
  })
  const createData = await create.json()
  if (!create.ok || createData.error || !createData.id) {
    throw new Error(createData?.error?.message ?? 'No se pudo crear media container en Instagram')
  }

  const publishBody = new URLSearchParams()
  publishBody.set('creation_id', createData.id)
  publishBody.set('access_token', params.accessToken)
  const publish = await fetch(
    `https://graph.facebook.com/v20.0/${params.igBusinessId}/media_publish`,
    {
      method: 'POST',
      body: publishBody,
    },
  )
  const publishData = await publish.json()
  if (!publish.ok || publishData.error || !publishData.id) {
    throw new Error(publishData?.error?.message ?? 'No se pudo publicar en Instagram')
  }
  return { id: publishData.id as string }
}
