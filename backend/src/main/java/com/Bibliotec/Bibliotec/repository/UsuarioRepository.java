package com.Bibliotec.Bibliotec.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.Bibliotec.Bibliotec.entity.Usuario;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByEmailAndIdNot(String email, Long id);

    @Query("SELECT u FROM Usuario u JOIN FETCH u.rol WHERE u.email = :email")
    Optional<Usuario> findByEmailConRol(@Param("email") String email);

    // Nombre del rol si el usuario existe y está ACTIVO; vacío en caso contrario
    @Query("SELECT r.nombre FROM Usuario u JOIN u.rol r WHERE u.email = :email AND u.activo = true")
    Optional<String> rolDeUsuarioActivo(@Param("email") String email);

    @Query(value = """
            SELECT u FROM Usuario u
            JOIN FETCH u.rol r
            WHERE (:busqueda IS NULL
                   OR LOWER(u.nombre) LIKE :busqueda
                   OR LOWER(u.email) LIKE :busqueda)
              AND (:rol IS NULL OR r.nombre = :rol)
              AND (:activo IS NULL OR u.activo = :activo)
            """,
            countQuery = """
            SELECT COUNT(u) FROM Usuario u
            JOIN u.rol r
            WHERE (:busqueda IS NULL
                   OR LOWER(u.nombre) LIKE :busqueda
                   OR LOWER(u.email) LIKE :busqueda)
              AND (:rol IS NULL OR r.nombre = :rol)
              AND (:activo IS NULL OR u.activo = :activo)
            """)
    Page<Usuario> buscar(@Param("busqueda") String busqueda,
                         @Param("rol") String rol,
                         @Param("activo") Boolean activo,
                         Pageable pageable);
}