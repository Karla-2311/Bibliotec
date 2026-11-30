package com.Bibliotec.Bibliotec.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.Bibliotec.Bibliotec.dto.AuthResponse;
import com.Bibliotec.Bibliotec.dto.LoginRequest;
import com.Bibliotec.Bibliotec.dto.RegistroRequest;
import com.Bibliotec.Bibliotec.service.AuthService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    // Endpoint de prueba: solo responde si mandas un token válido
    @GetMapping("/me")
    public Map<String, String> me(Authentication auth) {
        return Map.of("email", auth.getName(),
                      "rol", auth.getAuthorities().toString());
    }

    @PostMapping("/registro")
public ResponseEntity<AuthResponse> registro(@Valid @RequestBody RegistroRequest request) {
    return ResponseEntity.status(HttpStatus.CREATED).body(authService.registro(request));
}
}
