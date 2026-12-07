package com.Bibliotec.Bibliotec.repository;

import java.sql.Timestamp;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class PasswordResetRepository {

    private final JdbcTemplate jdbc;

    public PasswordResetRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // Al pedir un enlace nuevo, los anteriores dejan de servir
    public void invalidarPendientes(Long usuarioId) {
        jdbc.update("UPDATE password_reset_tokens SET usado = TRUE WHERE usuario_id = ? AND usado = FALSE",
                usuarioId);
    }

    // En la columna "token" se guarda el HASH, nunca el token real
    public void guardar(Long usuarioId, String tokenHash, Timestamp expiraEn) {
        jdbc.update("INSERT INTO password_reset_tokens (usuario_id, token, expira_en, usado) VALUES (?, ?, ?, FALSE)",
                usuarioId, tokenHash, expiraEn);
    }

    public Optional<Long> buscarUsuarioIdValido(String tokenHash) {
        return jdbc.query(
                "SELECT usuario_id FROM password_reset_tokens WHERE token = ? AND usado = FALSE AND expira_en > ?",
                (rs, i) -> rs.getLong(1),
                tokenHash, new Timestamp(System.currentTimeMillis()))
                .stream().findFirst();
    }

    // Devuelve cuántas filas cambió: si es 0, otro intento ya usó el token
    public int marcarUsado(String tokenHash) {
        return jdbc.update("UPDATE password_reset_tokens SET usado = TRUE WHERE token = ? AND usado = FALSE",
                tokenHash);
    }

    public int borrarVencidos() {
        return jdbc.update("DELETE FROM password_reset_tokens WHERE expira_en < ?",
                new Timestamp(System.currentTimeMillis()));
    }
}