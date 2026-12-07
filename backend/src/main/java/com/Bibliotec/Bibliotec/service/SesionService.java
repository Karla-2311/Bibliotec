package com.Bibliotec.Bibliotec.service;

import org.springframework.stereotype.Service;

import com.Bibliotec.Bibliotec.repository.TokenInvalidadoRepository;
import com.Bibliotec.Bibliotec.security.HashUtil;
import com.Bibliotec.Bibliotec.security.JwtService;

import io.jsonwebtoken.Claims;

@Service
public class SesionService {

    private final JwtService jwtService;
    private final TokenInvalidadoRepository tokenInvalidadoRepository;

    public SesionService(JwtService jwtService, TokenInvalidadoRepository tokenInvalidadoRepository) {
        this.jwtService = jwtService;
        this.tokenInvalidadoRepository = tokenInvalidadoRepository;
    }

    // Logout: el token deja de valer aunque todavía no haya vencido
    public void cerrarSesion(String token) {
        Claims claims = jwtService.leerClaims(token);
        tokenInvalidadoRepository.guardar(HashUtil.sha256(token), claims.getExpiration());
    }
}
