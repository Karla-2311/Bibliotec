package com.Bibliotec.Bibliotec.service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.Bibliotec.Bibliotec.dto.PageResponse;
import com.Bibliotec.Bibliotec.dto.PrestamoRequest;
import com.Bibliotec.Bibliotec.dto.PrestamoResponse;
import com.Bibliotec.Bibliotec.entity.Libro;
import com.Bibliotec.Bibliotec.entity.Prestamo;
import com.Bibliotec.Bibliotec.entity.Usuario;
import com.Bibliotec.Bibliotec.exception.RecursoNoEncontradoException;
import com.Bibliotec.Bibliotec.exception.ReglaNegocioException;
import com.Bibliotec.Bibliotec.repository.LibroRepository;
import com.Bibliotec.Bibliotec.repository.PrestamoRepository;
import com.Bibliotec.Bibliotec.repository.UsuarioRepository;

@Service
public class PrestamoService {

    private static final int MAX_PRESTAMOS_ACTIVOS = 3;
    private static final int DIAS_POR_DEFECTO = 14;
    private static final List<String> ESTADOS_ABIERTOS = List.of("ACTIVO", "VENCIDO");
    private static final Set<String> ESTADOS_VALIDOS = Set.of("ACTIVO", "VENCIDO", "DEVUELTO");
    private static final Set<String> CAMPOS_ORDENABLES = Set.of("fechaPrestamo", "fechaLimite", "estado", "id");
    private static final ZoneId ZONA = ZoneId.of("America/Mexico_City");

    private final PrestamoRepository prestamoRepository;
    private final UsuarioRepository usuarioRepository;
    private final LibroRepository libroRepository;

    public PrestamoService(PrestamoRepository prestamoRepository,
                           UsuarioRepository usuarioRepository,
                           LibroRepository libroRepository) {
        this.prestamoRepository = prestamoRepository;
        this.usuarioRepository = usuarioRepository;
        this.libroRepository = libroRepository;
    }

    @Transactional
    public PrestamoResponse registrar(PrestamoRequest req) {
        Usuario usuario = usuarioRepository.findById(req.usuarioId())
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe un usuario con id " + req.usuarioId()));

        if (!"LECTOR".equals(usuario.getRol().getNombre())) {
            throw new ReglaNegocioException("Los préstamos solo se registran a usuarios con rol LECTOR");
        }
        if (!Boolean.TRUE.equals(usuario.getActivo())) {
            throw new ReglaNegocioException("El usuario está desactivado");
        }

        // Bloquea la fila del libro para que dos préstamos simultáneos no se lleven el mismo ejemplar
        Libro libro = libroRepository.buscarParaActualizar(req.libroId())
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe un libro con id " + req.libroId()));

        if (libro.getEjemplaresDisponibles() <= 0) {
            throw new ReglaNegocioException("No hay ejemplares disponibles de este libro");
        }
        if (prestamoRepository.existsByUsuarioIdAndLibroIdAndEstadoIn(usuario.getId(), libro.getId(), ESTADOS_ABIERTOS)) {
            throw new ReglaNegocioException("El lector ya tiene este libro prestado");
        }
        if (prestamoRepository.countByUsuarioIdAndEstadoIn(usuario.getId(), ESTADOS_ABIERTOS) >= MAX_PRESTAMOS_ACTIVOS) {
            throw new ReglaNegocioException("El lector ya tiene " + MAX_PRESTAMOS_ACTIVOS + " préstamos activos");
        }

        int dias = req.dias() == null ? DIAS_POR_DEFECTO : req.dias();
        LocalDate hoy = hoy();

        Prestamo p = new Prestamo();
        p.setUsuario(usuario);
        p.setLibro(libro);
        p.setFechaPrestamo(hoy);
        p.setFechaLimite(hoy.plusDays(dias));
        p.setEstado("ACTIVO");

        libro.setEjemplaresDisponibles(libro.getEjemplaresDisponibles() - 1);

        return aResponse(prestamoRepository.save(p));
    }

    @Transactional
    public PrestamoResponse devolver(Long id) {
        Prestamo p = prestamoRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe un préstamo con id " + id));

        if ("DEVUELTO".equals(p.getEstado())) {
            throw new ReglaNegocioException("Este préstamo ya fue devuelto");
        }

        Libro libro = libroRepository.buscarParaActualizar(p.getLibro().getId())
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe el libro del préstamo"));

        p.setFechaDevolucion(hoy());
        p.setEstado("DEVUELTO");
        libro.setEjemplaresDisponibles(libro.getEjemplaresDisponibles() + 1);

        return aResponse(p);
    }

    // Personal (ADMIN / BIBLIOTECARIO): ve todos los préstamos
    @Transactional(readOnly = true)
    public PageResponse<PrestamoResponse> listar(String estado, String busqueda, LocalDate desde, LocalDate hasta,
                                                 int page, int size, String sortBy, String dir) {
        return buscar(estado, busqueda, null, desde, hasta, page, size, sortBy, dir);
    }

    // Lector: solo ve los suyos
    @Transactional(readOnly = true)
    public PageResponse<PrestamoResponse> misPrestamos(String email, String estado,
                                                       int page, int size, String sortBy, String dir) {
        Usuario u = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado"));
        return buscar(estado, null, u.getId(), null, null, page, size, sortBy, dir);
    }

    // ---------- auxiliares ----------

    private PageResponse<PrestamoResponse> buscar(String estado, String busqueda, Long usuarioId,
                                                  LocalDate desde, LocalDate hasta,
                                                  int page, int size, String sortBy, String dir) {
        String estadoLimpio = (estado == null || estado.isBlank()) ? null : estado.trim().toUpperCase();
        if (estadoLimpio != null && !ESTADOS_VALIDOS.contains(estadoLimpio)) {
            throw new ReglaNegocioException("Estado no válido. Usa ACTIVO, VENCIDO o DEVUELTO");
        }

        String campo = CAMPOS_ORDENABLES.contains(sortBy) ? sortBy : "fechaPrestamo";
        Sort.Direction direccion = "asc".equalsIgnoreCase(dir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        Sort orden = Sort.by(direccion, campo).and(Sort.by("id"));

        PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50), orden);

        String patron = (busqueda == null || busqueda.isBlank()) ? null : "%" + busqueda.trim().toLowerCase() + "%";

        Page<PrestamoResponse> resultado = prestamoRepository
                .buscar(estadoLimpio, patron, usuarioId, desde, hasta, pageable)
                .map(this::aResponse);

        return PageResponse.de(resultado);
    }

    private PrestamoResponse aResponse(Prestamo p) {
        return new PrestamoResponse(p.getId(),
                p.getUsuario().getId(), p.getUsuario().getNombre(),
                p.getLibro().getId(), p.getLibro().getTitulo(),
                p.getFechaPrestamo(), p.getFechaLimite(), p.getFechaDevolucion(), p.getEstado());
    }

    private LocalDate hoy() {
        return LocalDate.now(ZONA);
    }
}
