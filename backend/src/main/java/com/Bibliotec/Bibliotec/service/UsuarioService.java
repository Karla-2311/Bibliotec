package com.Bibliotec.Bibliotec.service;

import java.util.List;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.Bibliotec.Bibliotec.dto.CambioPasswordRequest;
import com.Bibliotec.Bibliotec.dto.PageResponse;
import com.Bibliotec.Bibliotec.dto.PerfilRequest;
import com.Bibliotec.Bibliotec.dto.UsuarioCrearRequest;
import com.Bibliotec.Bibliotec.dto.UsuarioEditarRequest;
import com.Bibliotec.Bibliotec.dto.UsuarioResponse;
import com.Bibliotec.Bibliotec.entity.Rol;
import com.Bibliotec.Bibliotec.entity.Usuario;
import com.Bibliotec.Bibliotec.exception.ConflictoException;
import com.Bibliotec.Bibliotec.exception.RecursoNoEncontradoException;
import com.Bibliotec.Bibliotec.exception.ReglaNegocioException;
import com.Bibliotec.Bibliotec.repository.PrestamoRepository;
import com.Bibliotec.Bibliotec.repository.RolRepository;
import com.Bibliotec.Bibliotec.repository.UsuarioRepository;

@Service
public class UsuarioService {

    private static final Set<String> CAMPOS_ORDENABLES = Set.of("nombre", "email", "id");

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PrestamoRepository prestamoRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository,
                          RolRepository rolRepository,
                          PrestamoRepository prestamoRepository,
                          PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.prestamoRepository = prestamoRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ================= ADMIN =================

    @Transactional(readOnly = true)
    public PageResponse<UsuarioResponse> listar(String busqueda, String rol, Boolean activo,
                                                int page, int size, String sortBy, String dir) {
        String campo = CAMPOS_ORDENABLES.contains(sortBy) ? sortBy : "nombre";
        Sort.Direction direccion = "desc".equalsIgnoreCase(dir) ? Sort.Direction.DESC : Sort.Direction.ASC;
        Sort orden = Sort.by(direccion, campo).and(Sort.by("id"));

        PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50), orden);

        String patron = (busqueda == null || busqueda.isBlank()) ? null : "%" + busqueda.trim().toLowerCase() + "%";
        String rolLimpio = (rol == null || rol.isBlank()) ? null : rol.trim().toUpperCase();

        Page<UsuarioResponse> resultado = usuarioRepository
                .buscar(patron, rolLimpio, activo, pageable)
                .map(this::aResponse);

        return PageResponse.de(resultado);
    }

    @Transactional(readOnly = true)
    public List<String> roles() {
        return rolRepository.findAll(Sort.by("id")).stream().map(Rol::getNombre).toList();
    }

    @Transactional(readOnly = true)
    public UsuarioResponse obtener(Long id) {
        return aResponse(buscarPorId(id));
    }

    @Transactional
    public UsuarioResponse crear(UsuarioCrearRequest req) {
        String email = req.email().trim().toLowerCase();
        if (usuarioRepository.existsByEmail(email)) {
            throw new ConflictoException("Ya existe una cuenta con ese correo");
        }

        Usuario u = new Usuario();
        u.setNombre(req.nombre().trim());
        u.setEmail(email);
        u.setTelefono(req.telefono());
        u.setPassword(passwordEncoder.encode(req.password()));
        u.setActivo(true);
        u.setRol(buscarRol(req.rol()));

        return aResponse(usuarioRepository.save(u));
    }

    @Transactional
    public UsuarioResponse actualizar(Long id, UsuarioEditarRequest req, String emailActual) {
        Usuario u = buscarPorId(id);
        String email = req.email().trim().toLowerCase();
        Rol rol = buscarRol(req.rol());
        boolean esPropia = u.getEmail().equals(emailActual);

        if (usuarioRepository.existsByEmailAndIdNot(email, id)) {
            throw new ConflictoException("Ya existe una cuenta con ese correo");
        }
        if (esPropia && !u.getRol().getId().equals(rol.getId())) {
            throw new ReglaNegocioException("No puedes cambiar tu propio rol");
        }
        if (esPropia && !u.getEmail().equals(email)) {
            throw new ReglaNegocioException("No puedes cambiar tu propio correo desde aquí");
        }

        u.setNombre(req.nombre().trim());
        u.setEmail(email);
        u.setTelefono(req.telefono());
        u.setRol(rol);
        if (req.password() != null && !req.password().isBlank()) {
            u.setPassword(passwordEncoder.encode(req.password()));
        }

        return aResponse(usuarioRepository.save(u));
    }

    @Transactional
    public UsuarioResponse cambiarEstado(Long id, boolean activo, String emailActual) {
        Usuario u = buscarPorId(id);
        if (!activo && u.getEmail().equals(emailActual)) {
            throw new ReglaNegocioException("No puedes desactivar tu propia cuenta");
        }
        u.setActivo(activo);
        return aResponse(usuarioRepository.save(u));
    }

    @Transactional
    public void eliminar(Long id, String emailActual) {
        Usuario u = buscarPorId(id);
        if (u.getEmail().equals(emailActual)) {
            throw new ReglaNegocioException("No puedes eliminar tu propia cuenta");
        }
        if (prestamoRepository.existsByUsuarioId(id)) {
            throw new ConflictoException(
                    "No se puede eliminar: el usuario tiene préstamos registrados. Desactívalo en su lugar");
        }
        usuarioRepository.delete(u);
    }

    // ================= PERFIL (usuario autenticado) =================

    @Transactional(readOnly = true)
    public UsuarioResponse perfil(String email) {
        return aResponse(buscarPorEmail(email));
    }

    @Transactional
    public UsuarioResponse actualizarPerfil(String email, PerfilRequest req) {
        Usuario u = buscarPorEmail(email);
        u.setNombre(req.nombre().trim());
        u.setTelefono(req.telefono());
        return aResponse(usuarioRepository.save(u));
    }

    @Transactional
    public void cambiarPassword(String email, CambioPasswordRequest req) {
        Usuario u = buscarPorEmail(email);
        if (!passwordEncoder.matches(req.actual(), u.getPassword())) {
            throw new ReglaNegocioException("La contraseña actual es incorrecta");
        }
        u.setPassword(passwordEncoder.encode(req.nueva()));
        usuarioRepository.save(u);
    }

    // ================= auxiliares =================

    private Usuario buscarPorId(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe un usuario con id " + id));
    }

    private Usuario buscarPorEmail(String email) {
        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado"));
    }

    private Rol buscarRol(String nombre) {
        return rolRepository.findByNombre(nombre.trim().toUpperCase())
                .orElseThrow(() -> new ReglaNegocioException("El rol '" + nombre + "' no existe"));
    }

    private UsuarioResponse aResponse(Usuario u) {
        return new UsuarioResponse(u.getId(), u.getNombre(), u.getEmail(), u.getTelefono(),
                u.getActivo(), u.getRol().getNombre());
    }
}
