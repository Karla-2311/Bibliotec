const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const REGEX_PASSWORD = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
const REGEX_TELEFONO = /^\d{10}$/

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

// Registro y cambio de contraseña
export function validarPasswordNueva(valor) {
  if (!valor) return 'La contraseña es obligatoria'
  if (!REGEX_PASSWORD.test(valor)) {
    return 'Mínimo 8 caracteres, una mayúscula, un número y un carácter especial'
  }
  return ''
}

export function validarConfirmacion(password, confirmacion) {
  if (!confirmacion) return 'Confirma la contraseña'
  if (password !== confirmacion) return 'Las contraseñas no coinciden'
  return ''
}

export function validarNombre(valor) {
  if (!valor.trim()) return 'El nombre es obligatorio'
  if (valor.trim().length > 100) return 'El nombre no puede pasar de 100 caracteres'
  return ''
}

export function validarTelefono(valor) {
  if (!valor.trim()) return 'El teléfono es obligatorio'
  if (!REGEX_TELEFONO.test(valor.trim())) return 'El teléfono debe tener 10 dígitos'
  return ''
}