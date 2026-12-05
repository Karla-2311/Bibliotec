package com.Bibliotec.Bibliotec.service;

import java.time.LocalDate;
import java.time.ZoneId;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.Bibliotec.Bibliotec.repository.PrestamoRepository;

@Component
public class PrestamoScheduler {

    private static final Logger log = LoggerFactory.getLogger(PrestamoScheduler.class);

    private final PrestamoRepository prestamoRepository;

    public PrestamoScheduler(PrestamoRepository prestamoRepository) {
        this.prestamoRepository = prestamoRepository;
    }

    // Todos los días a las 6:00 a.m. (hora de México)
    @Scheduled(cron = "0 0 6 * * *", zone = "America/Mexico_City")
    @Transactional
    public void marcarVencidos() {
        int cantidad = prestamoRepository.marcarVencidos(LocalDate.now(ZoneId.of("America/Mexico_City")));
        log.info("Préstamos marcados como vencidos: {}", cantidad);
    }
}
