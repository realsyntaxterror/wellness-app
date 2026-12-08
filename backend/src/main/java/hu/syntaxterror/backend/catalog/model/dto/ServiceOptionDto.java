package hu.syntaxterror.backend.catalog.model.dto;

import hu.syntaxterror.backend.catalog.model.domain.ServiceEntity;

public record ServiceOptionDto(
        Long id,
        String name
) {
    public ServiceOptionDto(ServiceEntity entity) {
        this(entity.getId(),
                entity.getName()
        );
    }
}
