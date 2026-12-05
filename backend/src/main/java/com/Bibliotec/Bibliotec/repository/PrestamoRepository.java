package com.Bibliotec.Bibliotec.repository;

import java.time.LocalDate;
import java.util.Collection;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.Bibliotec.Bibliotec.entity.Prestamo;

public interface PrestamoRepository extends JpaRepository<Prestamo, Long> {

    boolean existsByLibroId(Long libroId);

    boolean existsByUsuarioId(Long usuarioId);

    boolean existsByUsuarioIdAndLibroIdAndEstadoIn(Long usuarioId, Long libroId, Collection<String> estados);

    long countByUsuarioIdAndEstadoIn(Long usuarioId, Collection<String> estados);

    @Modifying
    @Query("UPDATE Prestamo p SET p.estado = 'VENCIDO' WHERE p.estado = 'ACTIVO' AND p.fechaLimite < :hoy")
    int marcarVencidos(@Param("hoy") LocalDate hoy);

    @Query(value = """
            SELECT p FROM Prestamo p
            JOIN FETCH p.usuario u
            JOIN FETCH p.libro l
            WHERE (:estado IS NULL OR p.estado = :estado)
              AND (:busqueda IS NULL OR LOWER(u.nombre) LIKE :busqueda OR LOWER(l.titulo) LIKE :busqueda)
              AND (:usuarioId IS NULL OR u.id = :usuarioId)
              AND (:desde IS NULL OR p.fechaPrestamo >= :desde)
              AND (:hasta IS NULL OR p.fechaPrestamo <= :hasta)
            """,
            countQuery = """
            SELECT COUNT(p) FROM Prestamo p
            JOIN p.usuario u
            JOIN p.libro l
            WHERE (:estado IS NULL OR p.estado = :estado)
              AND (:busqueda IS NULL OR LOWER(u.nombre) LIKE :busqueda OR LOWER(l.titulo) LIKE :busqueda)
              AND (:usuarioId IS NULL OR u.id = :usuarioId)
              AND (:desde IS NULL OR p.fechaPrestamo >= :desde)
              AND (:hasta IS NULL OR p.fechaPrestamo <= :hasta)
            """)
    Page<Prestamo> buscar(@Param("estado") String estado,
                          @Param("busqueda") String busqueda,
                          @Param("usuarioId") Long usuarioId,
                          @Param("desde") LocalDate desde,
                          @Param("hasta") LocalDate hasta,
                          Pageable pageable);
}