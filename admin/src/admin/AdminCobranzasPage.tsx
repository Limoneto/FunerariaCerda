export default function AdminCobranzasPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold text-ad-text">Cobranzas y AFIP</h1>
      <p className="mt-3 text-sm text-ad-muted">
        Módulo en diseño: comprobantes electrónicos (AFIP), cuotas dinámicas (efectivo u otros medios) y
        avisos al personal cuando haya cobros o saldos pendientes.
      </p>
      <ul className="mt-8 list-inside list-disc space-y-2 text-sm text-ad-muted">
        <li>Emisión / consulta de comprobantes y CAE</li>
        <li>Planes de cuotas editables y registro de pagos</li>
        <li>Bandeja de pendientes y notificaciones para administración</li>
      </ul>
    </div>
  )
}
