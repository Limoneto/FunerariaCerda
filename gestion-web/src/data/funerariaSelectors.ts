import type { Familiar, FunerariaState, Parentesco } from './types'

export function normalizeCuil(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 11)
}

function buildVinculo(state: FunerariaState, p: Parentesco) {
  const f = state.fallecidos.find((x) => x.cuil === p.fallecido)
  const rel = state.relaciones.find((r) => r.cod_relacion === p.cod_relacion)
  const muerte = state.muertes.find((m) => m.CUIL === p.fallecido)
  const causa = muerte
    ? state.causasMuertes.find((c) => c.codCausaMuerte === muerte.codCausaMuerte)
    : undefined
  const ec = f ? state.estadosCiviles.find((e) => e.cod === f.cod_estado_civil) : undefined
  const seg = f ? state.seguros.find((s) => s.cod === f.cod_seguro) : undefined
  return { parentesco: p, fallecido: f, relacion: rel, muerte, causa, estadoCivil: ec, seguro: seg }
}

export type ClienteVinculoVista = ReturnType<typeof buildVinculo>

export function getClienteVista(state: FunerariaState, familiarCuil: string | null) {
  if (!familiarCuil) return { familiar: null as Familiar | null, vinculos: [] as ClienteVinculoVista[] }
  const cuil = normalizeCuil(familiarCuil)
  const familiar = state.familiares.find((f) => f.cuil === cuil) ?? null
  if (!familiar) return { familiar: null, vinculos: [] as ClienteVinculoVista[] }
  const parentescos = state.parentescos.filter((p) => p.familiar === cuil)
  const vinculos = parentescos.map((p) => buildVinculo(state, p))
  return { familiar, vinculos }
}

export function pickCuilFromList(list: { cuil: string }[], selected: string): string {
  if (list.some((x) => x.cuil === selected)) return selected
  return list[0]?.cuil ?? ''
}
