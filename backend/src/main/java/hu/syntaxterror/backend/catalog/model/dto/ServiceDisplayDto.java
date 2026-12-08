package hu.syntaxterror.backend.catalog.model.dto;

import hu.syntaxterror.backend.catalog.model.domain.ServiceEntity;


import java.math.BigDecimal;

public record ServiceDisplayDto(
        Long id,
        String name,
        String description,
        BigDecimal price
) {
    public ServiceDisplayDto(ServiceEntity entity) {
        this(entity.getId(),
                entity.getName(),
                entity.getDescription(),
                entity.getPrice()
        );
    }
}
