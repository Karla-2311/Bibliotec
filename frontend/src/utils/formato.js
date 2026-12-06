// '2026-12-04' -> '04/12/2026' (sin pasar por Date, para evitar errores de zona horaria)
export function formatearFecha(iso) {
  if (!iso) return '—'
  const [anio, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${anio}`
}