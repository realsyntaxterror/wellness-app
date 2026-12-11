package hu.syntaxterror.backend.catalog.model.dto;

import hu.syntaxterror.backend.catalog.model.domain.ServiceEntity;
import hu.syntaxterror.backend.servicer.model.domain.ServicerServiceEntity;
import hu.syntaxterror.backend.servicer.model.dto.ServicerOptionDto;

import java.math.BigDecimal;

public record ServiceListItemDto(
        Long id,
        String name,
        String description,
        BigDecimal price,
        Integer minParticipants,
        Integer maxParticipants,
        ServicerOptionDto servicer
) {
    public ServiceListItemDto(ServicerServiceEntity entity) {
        this(entity.getService().getId(),
                entity.getService().getName(),
                entity.getService().getDescription(),
                entity.getService().getPrice(),
                entity.getService().getMinParticipants(),
                entity.getService().getMaxParticipants(),
                new ServicerOptionDto(entity.getServicer())
                );
    }

    public ServiceListItemDto(ServiceEntity entity) {
        this(entity.getId(),
                entity.getName(),
                entity.getDescription(),
                entity.getPrice(),
                entity.getMinParticipants(),
                entity.getMaxParticipants(),
                new ServicerOptionDto(null, null, null));
    }
}
