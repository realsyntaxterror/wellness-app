package hu.syntaxterror.backend.catalog.model.dto;

import java.math.BigDecimal;

public record CreateServiceDto(
        String name,
        String description,
        BigDecimal price,
        Integer minParticipants,
        Integer maxParticipants
) {
}
