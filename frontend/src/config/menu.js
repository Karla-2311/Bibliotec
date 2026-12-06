export const MENU = [
  { ruta: '/', texto: 'Inicio', icono: 'bi-speedometer2', roles: ['ADMIN', 'BIBLIOTECARIO', 'LECTOR'] },
  { ruta: '/libros', texto: 'Libros', icono: 'bi-book', roles: ['ADMIN', 'BIBLIOTECARIO', 'LECTOR'] },
  { ruta: '/prestamos', texto: 'Préstamos', icono: 'bi-arrow-left-right', roles: ['ADMIN', 'BIBLIOTECARIO'] },
  { ruta: '/mis-prestamos', texto: 'Mis préstamos', icono: 'bi-journal-bookmark', roles: ['LECTOR'] },
  { ruta: '/usuarios', texto: 'Usuarios', icono: 'bi-people', roles: ['ADMIN'] },
  { ruta: '/perfil', texto: 'Mi perfil', icono: 'bi-person-circle', roles: ['ADMIN', 'BIBLIOTECARIO', 'LECTOR'] },
]