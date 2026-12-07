package com.Bibliotec.Bibliotec.service;

import java.security.SecureRandom;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.Bibliotec.Bibliotec.entity.Usuario;
import com.Bibliotec.Bibliotec.exception.ReglaNegocioException;
import com.Bibliotec.Bibliotec.repository.PasswordResetRepository;
import com.Bibliotec.Bibliotec.repository.UsuarioRepository;
import com.Bibliotec.Bibliotec.security.HashUtil;

@Service
public class RecuperacionService {

    private static final Logger log = LoggerFactory.getLogger(RecuperacionService.class);
    private static final String MSG_ENLACE_INVALIDO = "El enlace no es válido o ya expiró. Solicita uno nuevo.";

    private final UsuarioRepository usuarioRepository;
    private final PasswordResetRepository resetRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final SecureRandom random = new SecureRandom();

    private final String frontendUrl;
    private final long minutosVigencia;
    private final boolean mostrarEnlaceEnLog;

    public RecuperacionService(UsuarioRepository usuarioRepository,
                               PasswordResetRepository resetRepository,
                               PasswordEncoder passwordEncoder,
                               EmailService emailService,
                               @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl,
                               @Value("${app.recuperacion.minutos:30}") long minutosVigencia,
                               @Value("${app.mail.log-links:false}") boolean mostrarEnlaceEnLog) {
        this.usuarioRepository = usuarioRepository;
        this.resetRepository = resetRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.frontendUrl = frontendUrl;
        this.minutosVigencia = minutosVigencia;
        this.mostrarEnlaceEnLog = mostrarEnlaceEnLog;
    }

    // Siempre responde igual exista o no el correo, para no revelar qué correos están registrados
    @Transactional
    public void solicitar(String email) {
        String correo = email.trim();

        usuarioRepository.findByEmail(correo).ifPresent(usuario -> {
            if (usuarioRepository.rolDeUsuarioActivo(correo).isEmpty()) {
                return; // cuenta desactivada
            }

            resetRepository.invalidarPendientes(usuario.getId());

            String token = generarToken();
            Timestamp expira = Timestamp.from(Instant.now().plus(minutosVigencia, ChronoUnit.MINUTES));
            resetRepository.guardar(usuario.getId(), HashUtil.sha256(token), expira);

            String enlace = frontendUrl + "/restablecer?token=" + token;

            emailService.enviar(correo, "BiblioTec: restablece tu contraseña",
                    "Hola " + usuario.getNombre() + ",\n\n"
                            + "Recibimos una solicitud para restablecer tu contraseña.\n"
                            + "Entra a este enlace (vale " + minutosVigencia + " minutos):\n\n"
                            + enlace + "\n\n"
                            + "Si no fuiste tú, ignora este mensaje.");

            if (mostrarEnlaceEnLog) {
                log.info("[DESARROLLO] Enlace de recuperación para {}: {}", correo, enlace);
            }
        });
    }

    @Transactional
    public void restablecer(String token, String nuevaPassword) {
        String hash = HashUtil.sha256(token.trim());

        Long usuarioId = resetRepository.buscarUsuarioIdValido(hash)
                .orElseThrow(() -> new ReglaNegocioException(MSG_ENLACE_INVALIDO));

        // Se marca como usado ANTES de cambiar la contraseña: el enlace sirve una sola vez
        if (resetRepository.marcarUsado(hash) == 0) {
            throw new ReglaNegocioException(MSG_ENLACE_INVALIDO);
        }

        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ReglaNegocioException(MSG_ENLACE_INVALIDO));
        usuario.setPassword(passwordEncoder.encode(nuevaPassword));
        usuarioRepository.save(usuario);
    }

    // 32 bytes aleatorios en Base64 URL-safe (43 caracteres)
    private String generarToken() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
