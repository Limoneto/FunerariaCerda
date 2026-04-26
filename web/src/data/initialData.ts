import type { FunerariaState } from './types'

export const initialFunerariaState: FunerariaState = {
  estadosCiviles: [
    { cod: 1, detalle: 'Soltero/a' },
    { cod: 2, detalle: 'Casado/a' },
    { cod: 3, detalle: 'Viudo/a' },
    { cod: 4, detalle: 'Divorciado/a' },
    { cod: 5, detalle: 'Unión convivencial' },
  ],
  seguros: [
    { cod: 1, nombre: 'PAMI', cobertura: 'Obra social' },
    { cod: 2, nombre: 'OSDE', cobertura: 'Plan 210' },
    { cod: 3, nombre: 'Swiss Medical', cobertura: 'SMG20' },
    { cod: 4, nombre: 'Sin obra social', cobertura: 'Particular' },
  ],
  causasMuertes: [
    { codCausaMuerte: 1, detalle: 'Causa natural — edad avanzada' },
    { codCausaMuerte: 2, detalle: 'Enfermedad' },
    { codCausaMuerte: 3, detalle: 'Accidente' },
    { codCausaMuerte: 4, detalle: 'Otra (registro judicial / médico)' },
  ],
  relaciones: [
    { cod_relacion: 1, detalle: 'Cónyuge / conviviente' },
    { cod_relacion: 2, detalle: 'Hijo/a' },
    { cod_relacion: 3, detalle: 'Padre / madre' },
    { cod_relacion: 4, detalle: 'Hermano/a' },
    { cod_relacion: 5, detalle: 'Otro familiar' },
  ],
  fallecidos: [
    {
      cuil: '27111222333',
      nombre: 'Rosa',
      apellido: 'Martínez',
      fecha_nac: '1948-03-12',
      ubicacion: 'Nicho sector A — fila 3',
      altura: 165,
      peso: 58,
      anchura: 42,
      cod_estado_civil: 3,
      cod_seguro: 1,
    },
  ],
  muertes: [
    {
      codCausaMuerte: 1,
      CUIL: '27111222333',
      fecha_hora: '2025-11-02T08:30:00',
      ubicacion: 'Residencia — CABA',
    },
  ],
  familiares: [
    {
      cuil: '20222333444',
      nombre: 'Lucía',
      apellido: 'Martínez',
      fecha_nac: '1975-07-21',
      dirección: 'Av. Corrientes 4500, CABA',
    },
  ],
  telefonos: [{ CUIL: '20222333444', Telefono: '+54 11 5555-1234' }],
  parentescos: [
    {
      fallecido: '27111222333',
      familiar: '20222333444',
      cod_relacion: 2,
    },
  ],
}
