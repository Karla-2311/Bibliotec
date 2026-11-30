package com.Bibliotec.Bibliotec.service;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

import com.Bibliotec.Bibliotec.dto.AuthResponse;
import com.Bibliotec.Bibliotec.dto.LoginRequest;
import com.Bibliotec.Bibliotec.entity.Usuario;
import com.Bibliotec.Bibliotec.repository.UsuarioRepository;
import com.Bibliotec.Bibliotec.security.JwtService;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UsuarioRepository usuarioRepository;
    private final JwtService jwtService;

    public AuthService(AuthenticationManager authenticationManager,
                       UsuarioRepository usuarioRepository,
                       JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.usuarioRepository = usuarioRepository;
        this.jwtService = jwtService;
    }

    public AuthResponse login(LoginRequest request) {
        // Lanza una excepción si el correo o la contraseña no coinciden
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password()));

        Usuario u = usuarioRepository.findByEmailConRol(request.email()).orElseThrow();
        String rol = u.getRol().getNombre();
        String token = jwtService.generarToken(u.getEmail(), rol);

        return new AuthResponse(token, u.getNombre(), u.getEmail(), rol);
    }
}
