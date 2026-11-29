package com.Bibliotec.Bibliotec.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.Bibliotec.Bibliotec.entity.Autor;

public interface AutorRepository extends JpaRepository<Autor, Long> {
}