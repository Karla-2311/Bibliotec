package com.Bibliotec.Bibliotec.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.Bibliotec.Bibliotec.entity.Libro;

import jakarta.persistence.LockModeType;

public interface LibroRepository extends JpaRepository<Libro, Long> {

    boolean existsByIsbn(String isbn);

    boolean existsByIsbnAndIdNot(String isbn, Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT l FROM Libro l WHERE l.id = :id")
    Optional<Libro> buscarParaActualizar(@Param("id") Long id);

    @Query("SELECT DISTINCT l.categoria FROM Libro l ORDER BY l.categoria")
    List<String> listarCategorias();

    @Query("""
            SELECT l FROM Libro l
            WHERE (:busqueda IS NULL
                   OR LOWER(l.titulo) LIKE :busqueda
                   OR EXISTS (SELECT a.id FROM l.autores a WHERE LOWER(a.nombre) LIKE :busqueda))
              AND (:categoria IS NULL OR LOWER(l.categoria) = :categoria)
              AND (:disponible IS NULL
                   OR (:disponible = TRUE AND l.ejemplaresDisponibles > 0)
                   OR (:disponible = FALSE AND l.ejemplaresDisponibles = 0))
            """)
    Page<Libro> buscar(@Param("busqueda") String busqueda,
                       @Param("categoria") String categoria,
                       @Param("disponible") Boolean disponible,
                       Pageable pageable);
}