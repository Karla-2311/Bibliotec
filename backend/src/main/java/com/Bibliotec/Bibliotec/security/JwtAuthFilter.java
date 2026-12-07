package com.Bibliotec.Bibliotec.security;

import java.io.IOException;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import com.Bibliotec.Bibliotec.repository.TokenInvalidadoRepository;
import com.Bibliotec.Bibliotec.repository.UsuarioRepository;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final TokenInvalidadoRepository tokenInvalidadoRepository;
    private final UsuarioRepository usuarioRepository;

    public JwtAuthFilter(JwtService jwtService,
                         TokenInvalidadoRepository tokenInvalidadoRepository,
                         UsuarioRepository usuarioRepository) {
        this.jwtService = jwtService;
        this.tokenInvalidadoRepository = tokenInvalidadoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");

        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);
            try {
                Claims claims = jwtService.leerClaims(token);

                // 1) ¿El token fue invalidado con un logout?
                boolean invalidado = tokenInvalidadoRepository.existe(HashUtil.sha256(token));

                if (!invalidado) {
                    // 2) ¿El usuario sigue existiendo y activo? Si sí, se usa su rol ACTUAL de la BD
                    usuarioRepository.rolDeUsuarioActivo(claims.getSubject()).ifPresent(rol -> {
                        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                                claims.getSubject(), null,
                                List.of(new SimpleGrantedAuthority("ROLE_" + rol)));
                        SecurityContextHolder.getContext().setAuthentication(auth);
                    });
                }
            } catch (JwtException | IllegalArgumentException e) {
                // Token inválido o vencido: no se autentica y Spring responde 401
            }
        }
        chain.doFilter(request, response);
    }
}