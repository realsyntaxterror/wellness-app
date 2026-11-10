package hu.syntaxterror.backend.catalog.model.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record CreateServiceDto(

        @NotBlank
        String name,

        @NotBlank
        String description,

        @NotNull
        @Positive
        BigDecimal price,

        @NotNull
        @Min(1)
        @Max(30)
        Integer minParticipants,

        @NotNull
        @Min(1)
        @Max(30)
        Integer maxParticipants

) {
}