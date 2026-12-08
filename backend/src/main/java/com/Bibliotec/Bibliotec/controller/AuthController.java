package com.Bibliotec.Bibliotec.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.Bibliotec.Bibliotec.dto.AuthResponse;
import com.Bibliotec.Bibliotec.dto.LoginRequest;
import com.Bibliotec.Bibliotec.dto.RecuperarRequest;
import com.Bibliotec.Bibliotec.dto.RegistroRequest;
import com.Bibliotec.Bibliotec.dto.RestablecerRequest;
import com.Bibliotec.Bibliotec.service.AuthService;
import com.Bibliotec.Bibliotec.service.NotificacionService;
import com.Bibliotec.Bibliotec.service.RecuperacionService;
import com.Bibliotec.Bibliotec.service.SesionService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final SesionService sesionService;
    private final RecuperacionService recuperacionService;
    private final NotificacionService notificacionService;

    public AuthController(AuthService authService,
                          SesionService sesionService,
                          RecuperacionService recuperacionService,
                          NotificacionService notificacionService) {
        this.authService = authService;
        this.sesionService = sesionService;
        this.recuperacionService = recuperacionService;
        this.notificacionService = notificacionService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/registro")
    public ResponseEntity<AuthResponse> registro(@Valid @RequestBody RegistroRequest request) {
        AuthResponse respuesta = authService.registro(request);
        // Solo llega aquí si el registro fue exitoso (si el correo existe, ya lanzó el 409)
        notificacionService.bienvenida(request.nombre(), request.telefono());
        return ResponseEntity.status(HttpStatus.CREATED).body(respuesta);
    }

    // Endpoint de prueba: solo responde si mandas un token válido
    @GetMapping("/me")
    public Map<String, String> me(Authentication auth) {
        return Map.of("email", auth.getName(),
                      "rol", auth.getAuthorities().toString());
    }

    // Invalida el token que se usó en esta petición
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@RequestHeader("Authorization") String header) {
        if (header.startsWith("Bearer ")) {
            sesionService.cerrarSesion(header.substring(7));
        }
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/recuperar")
    public Map<String, String> recuperar(@Valid @RequestBody RecuperarRequest request) {
        recuperacionService.solicitar(request.email());
        return Map.of("mensaje",
                "Si el correo está registrado, te enviamos un enlace para restablecer tu contraseña.");
    }

    @PostMapping("/restablecer")
    public Map<String, String> restablecer(@Valid @RequestBody RestablecerRequest request) {
        recuperacionService.restablecer(request.token(), request.password());
        return Map.of("mensaje", "Tu contraseña se restableció correctamente. Ya puedes iniciar sesión.");
    }
}