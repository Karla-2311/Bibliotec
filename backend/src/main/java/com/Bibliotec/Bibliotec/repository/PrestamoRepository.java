package com.Bibliotec.Bibliotec.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.Bibliotec.Bibliotec.entity.Prestamo;

public interface PrestamoRepository extends JpaRepository<Prestamo, Long> {

    boolean existsByLibroId(Long libroId);
}