package com.Bibliotec.Bibliotec.service;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.Bibliotec.Bibliotec.dto.AuthResponse;
import com.Bibliotec.Bibliotec.dto.LoginRequest;
import com.Bibliotec.Bibliotec.dto.RegistroRequest;
import com.Bibliotec.Bibliotec.entity.Rol;
import com.Bibliotec.Bibliotec.entity.Usuario;
import com.Bibliotec.Bibliotec.exception.ConflictoException;
import com.Bibliotec.Bibliotec.repository.RolRepository;
import com.Bibliotec.Bibliotec.repository.UsuarioRepository;
import com.Bibliotec.Bibliotec.security.JwtService;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(AuthenticationManager authenticationManager,
                       UsuarioRepository usuarioRepository,
                       RolRepository rolRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password()));

        Usuario u = usuarioRepository.findByEmailConRol(request.email()).orElseThrow();
        String rol = u.getRol().getNombre();
        String token = jwtService.generarToken(u.getEmail(), rol);

        return new AuthResponse(token, u.getNombre(), u.getEmail(), rol);
    }

    @Transactional
    public AuthResponse registro(RegistroRequest request) {
        String email = request.email().trim().toLowerCase();

        if (usuarioRepository.existsByEmail(email)) {
            throw new ConflictoException("Ya existe una cuenta con ese correo");
        }

        // Todo usuario que se registra solo es LECTOR; los demás roles los asigna el admin
        Rol rol = rolRepository.findByNombre("LECTOR")
                .orElseThrow(() -> new IllegalStateException("No existe el rol LECTOR"));

        Usuario u = new Usuario();
        u.setNombre(request.nombre().trim());
        u.setEmail(email);
        u.setTelefono(request.telefono());
        u.setPassword(passwordEncoder.encode(request.password()));
        u.setActivo(true);
        u.setRol(rol);
        usuarioRepository.save(u);

        String token = jwtService.generarToken(email, rol.getNombre());
        return new AuthResponse(token, u.getNombre(), email, rol.getNombre());
    }
}