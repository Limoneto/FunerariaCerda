/**
 * Contrato de permisos entre esta web (pública + portal familias) y las apps en otros repos.
 * El backend debe filtrar por rol; aquí se documenta el reparto de dominios.
 */

import type { FunerariaState } from '../data/types'

/** Claves que el portal familiar solo debería leer con su token. */
export const STATE_KEYS_LECTURA_CLIENTE: readonly (keyof FunerariaState)[] = [
  'fallecidos',
  'muertes',
  'familiares',
  'parentescos',
  'telefonos',
  'estadosCiviles',
  'seguros',
  'causasMuertes',
  'relaciones',
]

/** App de personal: lectura + altas/atribución (`Muerte.registradoPorCuil`, etc.). */
export const STATE_KEYS_APP_PERSONAL: readonly (keyof FunerariaState)[] = [
  ...STATE_KEYS_LECTURA_CLIENTE,
  'empleados',
]

/** Consola admin: stock, cadena de suministro, combos, paquetes, seguros, precios, alertas, comisiones. */
export const STATE_KEYS_APP_ADMIN: readonly (keyof FunerariaState)[] = [
  'estadosCiviles',
  'seguros',
  'causasMuertes',
  'relaciones',
  'fallecidos',
  'muertes',
  'familiares',
  'telefonos',
  'parentescos',
  'empleados',
  'stockArticulos',
  'pedidosSuministro',
  'combosPlanes',
  'paquetesFunerarios',
  'alertasSistema',
  'comisionesRegistro',
]

export type PortalWeb = 'publico' | 'portalCliente'
export type AppSister = 'appPersonal' | 'appAdmin'
