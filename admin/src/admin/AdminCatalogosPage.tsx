const CATALOGS = [
  { name: 'EstadosCiviles', desc: 'Estados civiles para fallecidos.' },
  { name: 'SEGUROS', desc: 'Obras sociales / prepagas asociadas.' },
  { name: 'CAUSAS_MUERTES', desc: 'Causas para el registro en MUERTES.' },
  { name: 'RELACIONES', desc: 'Tipos de parentesco (hijo/a, cónyuge, etc.).' },
] as const

export default function AdminCatalogosPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold text-ad-text">Catálogos</h1>
      <p className="mt-3 text-sm text-ad-muted">
        Mantenimiento de tablas maestras del esquema. Cada bloque puede ser un
        CRUD simple contra tu base.
      </p>
      <ul className="mt-8 space-y-3">
        {CATALOGS.map((c) => (
          <li
            key={c.name}
            className="rounded-lg border border-ad-border bg-ad-surface px-4 py-3"
          >
            <p className="font-mono text-sm font-medium text-ad-accent">{c.name}</p>
            <p className="mt-1 text-sm text-ad-muted">{c.desc}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
