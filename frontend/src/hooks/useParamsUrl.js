import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

export default function useParamsUrl() {
  const [params, setParams] = useSearchParams()

  // Cambia parámetros de la URL; si cambia un filtro, regresa a la página 0
  const actualizar = useCallback(
    (cambios, reiniciarPagina = true) => {
      setParams(
        (prev) => {
          const nuevo = new URLSearchParams(prev)
          Object.entries(cambios).forEach(([k, v]) => {
            if (v === '' || v === null || v === undefined) nuevo.delete(k)
            else nuevo.set(k, v)
          })
          if (reiniciarPagina) nuevo.delete('page')
          return nuevo
        },
        { replace: true },
      )
    },
    [setParams],
  )

  const limpiar = useCallback(() => setParams({}, { replace: true }), [setParams])

  return { params, actualizar, limpiar }
}