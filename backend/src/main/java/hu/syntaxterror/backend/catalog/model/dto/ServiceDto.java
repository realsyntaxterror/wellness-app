package hu.syntaxterror.backend.catalog.model.dto;

import hu.syntaxterror.backend.servicer.model.domain.ServicerServiceEntity;
import hu.syntaxterror.backend.servicer.model.dto.ServicerOptionDto;

import java.math.BigDecimal;

public record ServiceDto(
        Long id,
        String name,
        String description,
        BigDecimal price,
        Integer minParticipants,
        Integer maxParticipants,
        ServicerOptionDto servicer
) {
    public ServiceDto(ServicerServiceEntity entity) {
        this(entity.getId(),
                entity.getService().getName(),
                entity.getService().getDescription(),
                entity.getService().getPrice(),
                entity.getService().getMinParticipants(),
                entity.getService().getMaxParticipants(),
                new ServicerOptionDto(entity.getServicer())
                );
    }
}
