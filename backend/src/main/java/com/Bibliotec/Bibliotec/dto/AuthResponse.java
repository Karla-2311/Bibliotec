package com.Bibliotec.Bibliotec.dto;

public record AuthResponse(String token, String nombre, String email, String rol) {
}