package com.Bibliotec.Bibliotec.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.Bibliotec.Bibliotec.entity.Libro;

public interface LibroRepository extends JpaRepository<Libro, Long> {
}