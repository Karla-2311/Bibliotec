package com.Bibliotec.Bibliotec.dto;

public record UsuarioResponse(
        Long id,
        String nombre,
        String email,
        String telefono,
        Boolean activo,
        String rol) {
}
