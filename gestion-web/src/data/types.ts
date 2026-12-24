export type EstadoCivil = {
  cod: number
  detalle: string
}

export type Seguro = {
  cod: number
  nombre: string
  cobertura?: string
  /** Precio de lista / cuota (gestión en app admin) */
  precioLista?: number
  activo?: boolean
}

export type CausaMuerte = {
  codCausaMuerte: number
  detalle: string
}

export type Relacion = {
  cod_relacion: number
  detalle: string
}

export type Fallecido = {
  cuil: string
  nombre: string
  apellido: string
  fecha_nac: string
  ubicacion: string
  altura?: number
  peso?: number
  anchura?: number
  cod_estado_civil: number
  cod_seguro: number
}

export type Muerte = {
  codCausaMuerte: number
  CUIL: string
  fecha_hora: string
  ubicacion: string
  /** Empleado que registró o coordinó la carga (auditoría / comisiones) */
  registradoPorCuil?: string
  fechaRegistroIso?: string
  /** Texto del comunicado fúnebre (mayúsculas recomendadas) */
  velatorioLugar?: string
  /** Ej.: EL JUEVES 12 DE MARZO DEL 2026 */
  velatorioDiaTexto?: string
  velatorioHoraInicio?: string
  velatorioHoraSepultura?: string
  /** Foto del fallecido (data URL) */
  fotoFallecidoDataUrl?: string
  tratamiento?: 'Sr.' | 'Sra.'
}

/** Personal con comisión por defecto sobre lo que vende u ofrece (app en otro repo). */
export type Empleado = {
  cuil: string
  nombre: string
  apellido: string
  /** Porcentaje 0–100 sobre monto liquidable */
  comisionPorcentajeDefault: number
  activo: boolean
}

export type StockArticulo = {
  id: string
  sku: string
  nombre: string
  unidad: string
  cantidad: number
  stockMinimo: number
  precioUnitarioLista: number
  proveedorPreferidoNombre?: string
}

export type PedidoSuministroEstado =
  | 'borrador'
  | 'enviado'
  | 'parcial'
  | 'recibido'
  | 'cancelado'

export type LineaPedidoSuministro = {
  articuloId: string
  cantidadPedida: number
  cantidadRecibida?: number
  precioNegociado?: number
}

export type PedidoSuministro = {
  id: string
  creadoPorCuil: string
  estado: PedidoSuministroEstado
  proveedorNombre: string
  fechaAltaIso: string
  lineas: LineaPedidoSuministro[]
  notas?: string
}

export type ComboServicioItem = { articuloId: string; cantidad: number }

export type ComboPlan = {
  id: string
  nombre: string
  descripcion?: string
  precioVenta: number
  componentesStock: ComboServicioItem[]
  activo: boolean
  creadoPorCuil?: string
}

export type PaqueteFunerario = {
  id: string
  nombre: string
  nivel: 'economico' | 'estandar' | 'premium'
  precioLista: number
  costoInsumosBase?: number
  costoServiciosBase?: number
  comisionPorcentajeBase?: number
  incluyeCremacion: boolean
  incluyeVelatorioHoras?: number
  seguroCodOpcional?: number
  activo: boolean
}

export type AlertaTipo = 'stock_bajo' | 'pedido_atrasado' | 'seguro' | 'otra'

export type AlertaSistema = {
  id: string
  tipo: AlertaTipo
  titulo: string
  detalle: string
  severidad: 'info' | 'advertencia' | 'critico'
  articuloId?: string
  fechaIso: string
  leida: boolean
}

export type InsumoServicio = { articuloId: string; cantidad: number }

export type ServicioCatalogo = {
  id: number
  nombre: string
  descripcion: string
  precio: number
  activo: boolean
  costo?: number
  insumos?: InsumoServicio[]
}

export type LineaPrestacion = { servicioId: number; cantidad: number; cobertura?: number }

export type AvisoDueno = {
  id: number
  titulo: string
  detalle: string
  fechaIso: string
  leido: boolean
}

export type ComisionRegistro = {
  id: string
  empleadoCuil: string
  concepto: string
  ventaMonto: number
  comisionPorcentaje: number
  comisionMonto: number
  fechaIso: string
  referenciaTipo: 'paquete' | 'combo' | 'servicio' | 'otro'
  referenciaId?: string
  solicitudId?: string | null
  cobertura?: string | null
  costoMonto?: number
  liquidadaIso?: string | null
  liquidacionReferencia?: string
  liquidacionId?: string
}

export type LeadEstado = 'nuevo' | 'tomado' | 'en_tramite' | 'cerrado' | 'descartado_broma'

export type DocumentoSolicitud = { id: string; nombre: string; fechaIso: string }
export type TareaSolicitud = { id: string; titulo: string; completada: boolean }
export type MovimientoStock = { id: number; articulo: string; anterior: number; posterior: number; fechaIso: string }

export type LeadFamiliar = {
  id: string
  fechaIso: string
  contactoNombre: string
  contactoTelefono: string
  familiarCuil?: string
  fallecidoNombre: string
  fallecidoApellido: string
  fallecidoCuil?: string
  observaciones?: string
  sospechaBroma?: boolean
  adminNotificado?: boolean
  estado: LeadEstado
  asignadoEmpleadoCuil?: string
  paqueteId?: string
  costoInsumosFinal?: number
  costoServiciosFinal?: number
  tieneFoto?: boolean
  velatorio?: { fechaIso: string; sala: string } | null
  documentos?: DocumentoSolicitud[]
  tareas?: TareaSolicitud[]
  seguimiento?: { tipo: 'lead_creada' | 'lead_tomada' | 'lead_cerrada'; fechaIso: string }[]
}

export type HistorialEvento = {
  id: string
  fechaIso: string
  alcance: 'usuario' | 'empresa'
  tipo:
    | 'lead_creada'
    | 'lead_tomada'
    | 'lead_sospecha'
    | 'lead_cerrada'
    | 'plan_actualizado'
    | 'seguro_actualizado'
    | 'stock_actualizado'
    | 'comision_actualizada'
  referenciaId?: string
  actor: string
  detalle: string
}

export type Familiar = {
  cuil: string
  nombre: string
  apellido: string
  dirección: string
}

export type Telefono = {
  CUIL: string
  Telefono: string
}

export type Parentesco = {
  fallecido: string
  familiar: string
  cod_relacion: number
}

export type FunerariaState = {
  estadosCiviles: EstadoCivil[]
  seguros: Seguro[]
  causasMuertes: CausaMuerte[]
  relaciones: Relacion[]
  fallecidos: Fallecido[]
  muertes: Muerte[]
  familiares: Familiar[]
  telefonos: Telefono[]
  parentescos: Parentesco[]
  empleados: Empleado[]
  stockArticulos: StockArticulo[]
  pedidosSuministro: PedidoSuministro[]
  combosPlanes: ComboPlan[]
  paquetesFunerarios: PaqueteFunerario[]
  alertasSistema: AlertaSistema[]
  comisionesRegistro: ComisionRegistro[]
  leadsFamiliares: LeadFamiliar[]
  historialEventos: HistorialEvento[]
  serviciosCatalogo: ServicioCatalogo[]
  avisosDueno: { sinLeer: number; items: AvisoDueno[] }
  movimientosStock?: MovimientoStock[]
}
