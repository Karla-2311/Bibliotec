package com.Bibliotec.Bibliotec.dto;

import java.util.List;

public record LibroResponse(
        Long id,
        String titulo,
        String isbn,
        String categoria,
        Integer anio,
        Integer ejemplaresTotales,
        Integer ejemplaresDisponibles,
        List<AutorResponse> autores) {
}
