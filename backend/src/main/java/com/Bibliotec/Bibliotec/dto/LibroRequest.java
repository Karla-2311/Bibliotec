package com.Bibliotec.Bibliotec.dto;

import java.util.Set;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record LibroRequest(

        @NotBlank(message = "El título es obligatorio")
        @Size(max = 200, message = "El título no puede pasar de 200 caracteres")
        String titulo,

        @NotBlank(message = "El ISBN es obligatorio")
        @Size(max = 20, message = "El ISBN no puede pasar de 20 caracteres")
        String isbn,

        @NotBlank(message = "La categoría es obligatoria")
        @Size(max = 60, message = "La categoría no puede pasar de 60 caracteres")
        String categoria,

        @Min(value = 1000, message = "El año no es válido")
        @Max(value = 2100, message = "El año no es válido")
        Integer anio,

        @NotNull(message = "Los ejemplares son obligatorios")
        @Min(value = 1, message = "Debe haber al menos 1 ejemplar")
        Integer ejemplaresTotales,

        @NotEmpty(message = "Selecciona al menos un autor")
        Set<Long> autorIds) {
}
