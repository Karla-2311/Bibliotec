import { useState } from 'react'

const LEMA = 'Tu biblioteca escolar, a un clic de distancia'
const DESCRIPCION = 'Consulta el catálogo, solicita tus libros y lleva el control de tus devoluciones.'

export default function AuthLayout({ children }) {
  const [logoOk, setLogoOk] = useState(true)

  return (
    <div className="auth-split">
      {/* Mitad del formulario */}
      <section className="auth-form-side">
        <div className="auth-form-box">{children}</div>
      </section>

      {/* Mitad morada con logo y lema */}
      <aside className="auth-brand-side">
        <div className="auth-brand-content">
          <div className="auth-logo-badge">
            {logoOk ? (
              <img src="/logo.jpeg" alt="Logo de BiblioTec" onError={() => setLogoOk(false)} />
            ) : (
              <i className="bi bi-book-half text-biblio" style={{ fontSize: '4rem' }} />
            )}
          </div>

          <h2 className="h3 fw-bold mb-0">BiblioTec</h2>
          <div className="auth-lema-linea" />
          <p className="fs-5 mb-2 auth-lema">{LEMA}</p>
          <p className="small opacity-75 mb-0 auth-lema">{DESCRIPCION}</p>
        </div>
      </aside>
    </div>
  )
}