# BiblioTec

Sistema de gestión de biblioteca escolar: catálogo de libros y autores, préstamos y devoluciones, y control de acceso por roles.
Proyecto final individual full stack.

| | |
|---|---|
| **Sitio (producción)** | https://www.bibliotec.online |
| **API (producción)** | https://www.bibliotec.online/api |
| **Prototipo Figma** |  |
| **Tablero GitHub Projects** |  |
| **Pruebas de API** | carpeta [`bruno-bibliotec/`](bruno-bibliotec) |

## Stack

| Capa | Tecnología |
|---|---|
| Backend | Spring Boot 4, Spring Security (JWT sin estado), Spring Data JPA / Hibernate, Bean Validation |
| Base de datos | MySQL 8 (no MariaDB) con migraciones Flyway |
| Frontend | React + Vite, React Router, Bootstrap |
| Pruebas de API | Bruno |
| Notificaciones | Infobip (SMS y WhatsApp) |
| Despliegue | VPS propio (DigitalOcean, Ubuntu 24.04), Nginx, systemd, HTTPS con Certbot |

## Roles y permisos

| Pantalla / acción | ADMIN | BIBLIOTECARIO | LECTOR |
|---|:-:|:-:|:-:|
| Ver y buscar libros | ✔ | ✔ | ✔ |
| Crear / editar libros | ✔ | ✔ | ✖ |
| Gestionar préstamos | ✔ | ✔ | ✖ |
| Ver mis préstamos | ✖ | ✖ | ✔ |
| Gestionar usuarios | ✔ | ✖ | ✖ |

> Ajustar esta tabla si algún permiso difiere del comportamiento real.

## Usuarios de prueba

Los carga la migración `V2` de Flyway. Contraseña de todos: `Biblio123*`.

| Rol | Correo |
|---|---|
| ADMIN | admin@bibliotec.com |
| BIBLIOTECARIO | biblio@bibliotec.com |
| LECTOR | lector@bibliotec.com |

Las contraseñas se guardan con hash (BCrypt); nunca en texto plano.

## Modelo de datos

Relación **N:M** entre libros y autores (tabla intermedia). Un usuario puede tener muchos préstamos; un préstamo pertenece a un usuario y a un libro.
Tablas de seguridad: `password_reset_tokens` (tokens de recuperación guardados como hash) y `tokens_invalidados` (tokens JWT cerrados con logout).

_PEGAR_AQUI_DIAGRAMA_ER_ (imagen en `docs/er.png`)

## Decisiones de seguridad y calidad

- **Validaciones en el servidor** (Bean Validation) además de las del frontend; el frontend solo ayuda al usuario.
- **Paginación y filtros del lado del servidor**; los parámetros viajan en la URL y la interfaz los mantiene sincronizados.
- **JWT** (HS256) con el rol como claim. En cada petición el filtro revisa que el token no esté invalidado y que el usuario siga activo, y usa el rol actual de la base.
- **Logout real**: se guarda el hash SHA-256 del token en `tokens_invalidados`; deja de servir aunque no haya expirado.
- **Recuperación de contraseña**: token aleatorio guardado como hash SHA-256, caduca a los 30 minutos y es de un solo uso (`UPDATE ... WHERE usado = FALSE`, atómico). La respuesta es la misma exista o no el correo.
- **Contraseñas con BCrypt**. El repositorio no contiene secretos: `application.properties` está en `.gitignore` y se incluye `application.properties.example` con valores de ejemplo.
- **Notificaciones**: mensaje de bienvenida (SMS y WhatsApp) al registrarse, de forma asíncrona; los teléfonos se enmascaran en los logs.
- El backend escucha solo en `127.0.0.1`; Nginx es la única entrada pública.

## Ejecutar en local

Requisitos: Java 17+, Node 20+, MySQL 8.

```bash
# 1. Base de datos
mysql -u root -p -e "CREATE DATABASE bibliotec CHARACTER SET utf8mb4;"

# 2. Backend
cp src/main/resources/application.properties.example src/main/resources/application.properties
# editar usuario/contraseña de MySQL y app.jwt.secret
./mvnw spring-boot:run          # Windows: .\mvnw.cmd spring-boot:run
# Flyway crea las tablas (V1) y carga los datos de prueba (V2)

# 3. Frontend
cd frontend
npm install
npm run dev
```

Alternativa: importar `database/bibliotec.sql` (volcado con esquema y datos de prueba).

## Pruebas de API con Bruno

1. Abrir Bruno → *Open Collection* → carpeta `bruno-bibliotec`.
2. Elegir el entorno `Produccion` (o `Local`).
3. Ejecutar la colección completa (*Run*) en orden. Cubre: login correcto (200), contraseña incorrecta (401), validaciones (400), endpoints con y sin token (200/401), autorización por rol (403), regla de negocio de préstamos y logout con token invalidado (401).

La colección no guarda tokens ni secretos: el token se obtiene al hacer login y vive solo en memoria.

## Despliegue

- VPS propio en DigitalOcean (Ubuntu 24.04, 2 GB), firewall UFW (solo SSH y Nginx).
- **Backend**: JAR ejecutado como servicio **systemd** con usuario sin privilegios, escuchando en `127.0.0.1:8080`. La configuración con credenciales vive solo en el servidor (`/opt/bibliotec/application.properties`, permisos 600).
- **Frontend**: build estático de React servido por **Nginx**, con *fallback* a `index.html` para las rutas de React.
- **Nginx** como proxy inverso: `/api/` → backend; el resto → archivos estáticos.
- **HTTPS** con Let's Encrypt (Certbot) para `www.bibliotec.online`, con renovación automática.
- Base de datos MySQL 8 en el mismo servidor, con un usuario dedicado de permisos limitados.

## Pendientes y limitaciones (documentadas con honestidad)

1. **Correo electrónico real (Postfix con SPF/DKIM): no implementado.**
   El servidor de DigitalOcean bloquea de forma predeterminada los puertos SMTP salientes en cuentas nuevas (25, 465 y 587). Se comprobó desde el propio servidor:
   ```
   nc -4 -zv -w 6 smtp.gmail.com 465   -> timed out
   nc -4 -zv -w 6 smtp.gmail.com 587   -> timed out
   ```
   Sin salida SMTP no se puede entregar correo, ni directo ni mediante relay. El código ya está preparado (`EmailService` con `JavaMailSender`): al habilitar el servidor de correo y publicar SPF/DKIM del dominio, funcionaría sin cambios.
   Mientras tanto, el flujo de recuperación de contraseña **funciona completo**: el enlace de restablecimiento se escribe en el log del servidor (`app.mail.log-links=true`, solo para demostración).
2. **WhatsApp**: usa el *sandbox* de Infobip (cuenta de prueba), que solo envía a números verificados que antes escribieron al número del sandbox. El SMS funciona con la misma limitación de la cuenta de prueba.
3. _Añadir aquí cualquier otro punto que quede sin terminar._

## Autoría

Proyecto individual desarrollado por Karla.