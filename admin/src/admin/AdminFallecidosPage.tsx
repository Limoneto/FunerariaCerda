export default function AdminFallecidosPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold text-ad-text">Fallecidos</h1>
      <p className="mt-3 max-w-2xl text-sm text-ad-muted">
        Vista previa del listado según el modelo{' '}
        <strong className="text-ad-text">FALLECIDOS</strong> (CUIL, nombre,
        apellido, fechas, estado civil, seguro, medidas, ubicación). Conectá tu
        API o cliente SQL para reemplazar este marcador de posición.
      </p>
      <div className="mt-8 overflow-hidden rounded-lg border border-ad-border">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ad-border bg-ad-surface text-ad-muted">
            <tr>
              <th className="px-4 py-3 font-medium">CUIL</th>
              <th className="px-4 py-3 font-medium">Apellido, nombre</th>
              <th className="px-4 py-3 font-medium">Nac.</th>
            </tr>
          </thead>
          <tbody className="text-ad-text">
            <tr className="border-b border-ad-border/60">
              <td className="px-4 py-3 text-ad-muted">—</td>
              <td className="px-4 py-3 text-ad-muted">Sin datos cargados</td>
              <td className="px-4 py-3 text-ad-muted">—</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
