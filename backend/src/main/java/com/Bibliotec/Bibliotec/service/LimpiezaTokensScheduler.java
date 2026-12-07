package com.Bibliotec.Bibliotec.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.Bibliotec.Bibliotec.repository.PasswordResetRepository;
import com.Bibliotec.Bibliotec.repository.TokenInvalidadoRepository;

@Component
public class LimpiezaTokensScheduler {

    private static final Logger log = LoggerFactory.getLogger(LimpiezaTokensScheduler.class);

    private final TokenInvalidadoRepository tokenInvalidadoRepository;
    private final PasswordResetRepository passwordResetRepository;

    public LimpiezaTokensScheduler(TokenInvalidadoRepository tokenInvalidadoRepository,
                                   PasswordResetRepository passwordResetRepository) {
        this.tokenInvalidadoRepository = tokenInvalidadoRepository;
        this.passwordResetRepository = passwordResetRepository;
    }

    @Scheduled(cron = "0 30 3 * * *", zone = "America/Mexico_City")
    public void limpiar() {
        int a = tokenInvalidadoRepository.borrarVencidos();
        int b = passwordResetRepository.borrarVencidos();
        log.info("Limpieza de tokens: {} sesiones y {} enlaces de recuperación vencidos eliminados", a, b);
    }
}
