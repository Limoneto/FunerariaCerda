import type { Fallecido, Muerte } from '../data/types'

const MESES = [
  'ENERO',
  'FEBRERO',
  'MARZO',
  'ABRIL',
  'MAYO',
  'JUNIO',
  'JULIO',
  'AGOSTO',
  'SEPTIEMBRE',
  'OCTUBRE',
  'NOVIEMBRE',
  'DICIEMBRE',
] as const

/** Línea tipo: EL DÍA 10 DE MARZO DEL 2026 */
export function lineaFechaFallecimiento(fechaHoraIso: string): string {
  const d = new Date(fechaHoraIso)
  if (Number.isNaN(d.getTime())) return ''
  const dia = d.getDate()
  const mes = MESES[d.getMonth()]
  const anio = d.getFullYear()
  return `EL DIA ${dia} DE ${mes} DEL ${anio}`
}

export function edadAlFallecimiento(fechaNac: string, fechaMuerteIso: string): number {
  const n = new Date(fechaNac)
  const m = new Date(fechaMuerteIso)
  if (Number.isNaN(n.getTime()) || Number.isNaN(m.getTime())) return 0
  let edad = m.getFullYear() - n.getFullYear()
  const dm = m.getMonth() - n.getMonth()
  if (dm < 0 || (dm === 0 && m.getDate() < n.getDate())) edad -= 1
  return Math.max(0, edad)
}

export function nombreCompletoMayus(f: Fallecido): string {
  return `${f.nombre} ${f.apellido}`.trim().toLocaleUpperCase('es-AR')
}

export function lineaVelatorio(muerte: Muerte): string {
  const lugar = (muerte.velatorioLugar ?? 'NUESTRAS INSTALACIONES').trim().toUpperCase()
  const dia = (muerte.velatorioDiaTexto ?? '').trim().toUpperCase()
  const ini = (muerte.velatorioHoraInicio ?? '08:00').trim()
  const finRaw = (muerte.velatorioHoraSepultura ?? '16:00').trim()
  const horaFin = /hs$/i.test(finRaw) ? finRaw.toUpperCase() : `${finRaw}HS`
  const medio = dia ? `${lugar} ${dia} ` : `${lugar} `
  return `EL VELATORIO SE REALIZARA EN ${medio}DE ${ini} HASTA SU SEPULTURA A LAS ${horaFin}`
}

export const TEXTO_CONDOLENCIAS =
  'EN ESTOS MOMENTOS DIFÍCILES, QUEREMOS EXPRESAR NUESTRAS MÁS SINCERAS CONDOLENCIAS A SUS FAMILIARES Y SERES QUERIDOS, QUE SUS HERMOSOS RECUERDOS Y EL LEGADO DE SU VIDA PERMANEZCA EN SUS RECUERDOS POR SIEMPRE.'

export function añosNacimientoMuerte(f: Fallecido, muerte: Muerte): { nac: string; fall: string } {
  const n = new Date(f.fecha_nac)
  const m = new Date(muerte.fecha_hora)
  return {
    nac: Number.isNaN(n.getTime()) ? '—' : String(n.getFullYear()),
    fall: Number.isNaN(m.getTime()) ? '—' : String(m.getFullYear()),
  }
}
