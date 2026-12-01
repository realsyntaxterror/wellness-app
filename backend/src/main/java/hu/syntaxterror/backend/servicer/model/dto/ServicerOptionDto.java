package hu.syntaxterror.backend.servicer.model.dto;

import hu.syntaxterror.backend.user.model.domain.UserEntity;

public record ServicerOptionDto(
        Long id,
        String name,
        String email
) {
    public ServicerOptionDto(UserEntity entity) {
        this(entity.getId(), entity.getFirstName() + " " + entity.getLastName(), entity.getEmail());
    }
}
