package com.Bibliotec.Bibliotec.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record PrestamoRequest(

        @NotNull(message = "Selecciona un lector")
        Long usuarioId,

        @NotNull(message = "Selecciona un libro")
        Long libroId,

        @Min(value = 1, message = "El préstamo debe ser de al menos 1 día")
        @Max(value = 30, message = "El préstamo no puede pasar de 30 días")
        Integer dias) {
}
