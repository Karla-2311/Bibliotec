package com.Bibliotec.Bibliotec.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.Bibliotec.Bibliotec.dto.LectorResponse;
import com.Bibliotec.Bibliotec.dto.PageResponse;
import com.Bibliotec.Bibliotec.dto.PrestamoRequest;
import com.Bibliotec.Bibliotec.dto.PrestamoResponse;
import com.Bibliotec.Bibliotec.repository.UsuarioRepository;
import com.Bibliotec.Bibliotec.service.PrestamoService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/prestamos")
public class PrestamoController {

    private final PrestamoService prestamoService;
    private final UsuarioRepository usuarioRepository;

    public PrestamoController(PrestamoService prestamoService, UsuarioRepository usuarioRepository) {
        this.prestamoService = prestamoService;
        this.usuarioRepository = usuarioRepository;
    }

    // ADMIN y BIBLIOTECARIO: todos los préstamos, con filtros
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','BIBLIOTECARIO')")
    public PageResponse<PrestamoResponse> listar(
            @RequestParam(required = false) String estado,
            @RequestParam(required = false) String busqueda,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "fechaPrestamo") String sortBy,
            @RequestParam(defaultValue = "desc") String dir) {
        return prestamoService.listar(estado, busqueda, desde, hasta, page, size, sortBy, dir);
    }

    // Cualquier usuario autenticado: solo ve SUS préstamos
    @GetMapping("/mis")
    public PageResponse<PrestamoResponse> mis(
            Authentication auth,
            @RequestParam(required = false) String estado,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "fechaPrestamo") String sortBy,
            @RequestParam(defaultValue = "desc") String dir) {
        return prestamoService.misPrestamos(auth.getName(), estado, page, size, sortBy, dir);
    }

    // Lectores activos para elegir a quién se le presta un libro (máx. 10 resultados)
    @GetMapping("/lectores")
    @PreAuthorize("hasAnyRole('ADMIN','BIBLIOTECARIO')")
    public List<LectorResponse> lectores(@RequestParam(required = false) String busqueda) {
        String patron = (busqueda == null || busqueda.isBlank())
                ? null
                : "%" + busqueda.trim().toLowerCase() + "%";

        return usuarioRepository
                .buscar(patron, "LECTOR", true, PageRequest.of(0, 10, Sort.by("nombre")))
                .getContent()
                .stream()
                .map(u -> new LectorResponse(u.getId(), u.getNombre(), u.getEmail()))
                .toList();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','BIBLIOTECARIO')")
    public ResponseEntity<PrestamoResponse> registrar(@Valid @RequestBody PrestamoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(prestamoService.registrar(request));
    }

    @PutMapping("/{id}/devolucion")
    @PreAuthorize("hasAnyRole('ADMIN','BIBLIOTECARIO')")
    public PrestamoResponse devolver(@PathVariable Long id) {
        return prestamoService.devolver(id);
    }
}
