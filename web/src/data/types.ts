export type EstadoCivil = {
  cod: number
  detalle: string
}

export type Seguro = {
  cod: number
  nombre: string
  cobertura?: string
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
}

export type Familiar = {
  cuil: string
  nombre: string
  apellido: string
  fecha_nac: string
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
}
