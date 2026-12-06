const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const REGEX_PASSWORD = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/

export function validarEmail(valor) {
  if (!valor.trim()) return 'El correo es obligatorio'
  if (!REGEX_EMAIL.test(valor.trim())) return 'El correo no es válido'
  return ''
}

// En el login solo se pide que no esté vacía
export function validarPasswordLogin(valor) {
  if (!valor) return 'La contraseña es obligatoria'
  return ''
}

// Para registro y cambio de contraseña 
export function validarPasswordNueva(valor) {
  if (!valor) return 'La contraseña es obligatoria'
  if (!REGEX_PASSWORD.test(valor)) {
    return 'Mínimo 8 caracteres, una mayúscula, un número y un carácter especial'
  }
  return ''
}