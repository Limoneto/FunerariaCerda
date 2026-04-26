export default function AdminDashboardPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold text-ad-text">Inicio</h1>
      <p className="mt-3 text-ad-muted">
        Resumen operativo y accesos rápidos. Cuando conectes la base de datos
        (tablas FALLECIDOS, MUERTES, FAMILIARES, PARENTEZCOS, etc.), acá podés
        mostrar métricas y tareas pendientes.
      </p>
      <ul className="mt-8 list-inside list-disc space-y-2 text-sm text-ad-muted">
        <li>Registro de personas fallecidas y datos de velatorio</li>
        <li>Registro de defunción vinculado a causas y fechas</li>
        <li>Familiares, teléfonos y vínculos con el fallecido</li>
        <li>Tablas maestras: estados civiles, seguros, relaciones</li>
        <li>Cobranzas y AFIP: cuotas, comprobantes y pendientes (sección dedicada)</li>
      </ul>
    </div>
  )
}
