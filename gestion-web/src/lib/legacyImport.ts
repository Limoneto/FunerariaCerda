export type LegacyRowClean = {
  id: string
  nombre: string
  nivel: 'economico' | 'estandar' | 'premium'
  precioLista: number
  costoInsumosBase: number
  costoServiciosBase: number
  comisionPorcentajeBase: number
}

export type LegacyImportResult = {
  rows: LegacyRowClean[]
  rejected: number
}

function toKey(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')
}

function pickValue(rec: Record<string, unknown>, aliases: string[]): string {
  const map = new Map<string, string>()
  Object.entries(rec).forEach(([k, v]) => map.set(toKey(k), String(v ?? '').trim()))
  for (const alias of aliases) {
    const found = map.get(toKey(alias))
    if (found) return found
  }
  return ''
}

function parseMoney(raw: string): number {
  const clean = raw.replace(/[^\d,.-]/g, '').trim()
  if (!clean) return 0
  const comma = clean.includes(',')
  const dot = clean.includes('.')
  if (comma && dot) {
    const lastComma = clean.lastIndexOf(',')
    const lastDot = clean.lastIndexOf('.')
    const normalized =
      lastComma > lastDot
        ? clean.replace(/\./g, '').replace(',', '.')
        : clean.replace(/,/g, '')
    return Number(normalized) || 0
  }
  if (comma) return Number(clean.replace(/\./g, '').replace(',', '.')) || 0
  return Number(clean.replace(/,/g, '')) || 0
}

function parsePercent(raw: string): number {
  const n = parseMoney(raw.replace('%', ''))
  if (n < 0) return 0
  return n > 100 ? 100 : n
}

function normalizeNivel(raw: string): 'economico' | 'estandar' | 'premium' {
  const k = toKey(raw)
  if (k.includes('prem')) return 'premium'
  if (k.includes('eco') || k.includes('basic')) return 'economico'
  return 'estandar'
}

function slugify(raw: string): string {
  return toKey(raw).slice(0, 28) || `plan-${Math.random().toString(36).slice(2, 8)}`
}

function parseAsJson(input: string): Record<string, unknown>[] | null {
  try {
    const data = JSON.parse(input)
    if (Array.isArray(data)) return data as Record<string, unknown>[]
    if (data && typeof data === 'object') {
      const rec = data as Record<string, unknown>
      for (const key of ['rows', 'data', 'items', 'records']) {
        const v = rec[key]
        if (Array.isArray(v)) return v as Record<string, unknown>[]
      }
      return [rec]
    }
    return null
  } catch {
    return null
  }
}

function splitLine(line: string, delimiter: string): string[] {
  return line.split(delimiter).map((x) => x.trim().replace(/^"|"$/g, ''))
}

function detectDelimiter(header: string): string {
  const cands = [';', ',', '\t', '|']
  let best = ','
  let score = -1
  for (const d of cands) {
    const count = (header.match(new RegExp(`\\${d}`, 'g')) ?? []).length
    if (count > score) {
      best = d
      score = count
    }
  }
  return best
}

function parseAsTable(input: string): Record<string, unknown>[] {
  const lines = input
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  if (lines.length < 2) return []
  const delimiter = detectDelimiter(lines[0])
  const headers = splitLine(lines[0], delimiter)
  return lines.slice(1).map((line) => {
    const cells = splitLine(line, delimiter)
    const row: Record<string, unknown> = {}
    headers.forEach((h, i) => {
      row[h] = cells[i] ?? ''
    })
    return row
  })
}

function normalizeRow(raw: Record<string, unknown>): LegacyRowClean | null {
  const nombre =
    pickValue(raw, ['nombre', 'plan', 'paquete', 'servicio', 'descripcion']) || 'Plan sin nombre'
  const nivel = normalizeNivel(pickValue(raw, ['nivel', 'tipo', 'categoria']))
  const precioLista = parseMoney(pickValue(raw, ['precio', 'preciolista', 'venta', 'valor']))
  const costoInsumosBase = parseMoney(
    pickValue(raw, ['costoinsumos', 'insumos', 'costomaterial', 'costobaseinsumos']),
  )
  const costoServiciosBase = parseMoney(
    pickValue(raw, ['costoservicios', 'servicios', 'costomanoobra', 'costobaseservicios']),
  )
  const comisionPorcentajeBase = parsePercent(
    pickValue(raw, ['comision', 'comisionporcentaje', 'comisiones', 'porcentajecomision']),
  )

  if (precioLista <= 0 && costoInsumosBase <= 0 && costoServiciosBase <= 0) return null
  return {
    id: slugify(nombre),
    nombre,
    nivel,
    precioLista,
    costoInsumosBase,
    costoServiciosBase,
    comisionPorcentajeBase,
  }
}

export function parseLegacyImport(input: string): LegacyImportResult {
  const source = input.trim()
  if (!source) return { rows: [], rejected: 0 }
  const parsed = parseAsJson(source) ?? parseAsTable(source)
  if (parsed.length === 0) return { rows: [], rejected: 0 }
  const rows: LegacyRowClean[] = []
  let rejected = 0
  for (const rec of parsed) {
    const clean = normalizeRow(rec)
    if (clean) rows.push(clean)
    else rejected += 1
  }
  return { rows, rejected }
}
