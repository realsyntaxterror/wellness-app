package hu.syntaxterror.backend.catalog.model.dto;

import java.math.BigDecimal;

public record ServiceDto(
        Long id,
        String name,
        String description,
        BigDecimal price,
        Integer minParticipants,
        Integer maxParticipants
) {
}
