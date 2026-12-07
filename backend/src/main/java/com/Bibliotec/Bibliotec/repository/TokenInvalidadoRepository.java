package com.Bibliotec.Bibliotec.repository;

import java.sql.Timestamp;
import java.util.Date;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class TokenInvalidadoRepository {

    private final JdbcTemplate jdbc;

    public TokenInvalidadoRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public boolean existe(String tokenHash) {
        Integer n = jdbc.queryForObject(
                "SELECT COUNT(*) FROM tokens_invalidados WHERE token_hash = ?", Integer.class, tokenHash);
        return n != null && n > 0;
    }

    // Se guarda hasta que el token venza solo; después ya no hace falta recordarlo
    public void guardar(String tokenHash, Date expiraEn) {
        jdbc.update("INSERT IGNORE INTO tokens_invalidados (token_hash, expira_en) VALUES (?, ?)",
                tokenHash, new Timestamp(expiraEn.getTime()));
    }

    public int borrarVencidos() {
        return jdbc.update("DELETE FROM tokens_invalidados WHERE expira_en < ?",
                new Timestamp(System.currentTimeMillis()));
    }
}
