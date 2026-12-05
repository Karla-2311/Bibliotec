package com.Bibliotec.Bibliotec.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.Bibliotec.Bibliotec.dto.CambioPasswordRequest;
import com.Bibliotec.Bibliotec.dto.PerfilRequest;
import com.Bibliotec.Bibliotec.dto.UsuarioResponse;
import com.Bibliotec.Bibliotec.service.UsuarioService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/perfil")
public class PerfilController {

    private final UsuarioService usuarioService;

    public PerfilController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    public UsuarioResponse ver(Authentication auth) {
        return usuarioService.perfil(auth.getName());
    }

    @PutMapping
    public UsuarioResponse actualizar(@Valid @RequestBody PerfilRequest request, Authentication auth) {
        return usuarioService.actualizarPerfil(auth.getName(), request);
    }

    @PutMapping("/password")
    public ResponseEntity<Void> cambiarPassword(@Valid @RequestBody CambioPasswordRequest request,
                                                Authentication auth) {
        usuarioService.cambiarPassword(auth.getName(), request);
        return ResponseEntity.noContent().build();
    }
}
