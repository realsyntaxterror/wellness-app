package hu.syntaxterror.backend.user.model.dto;

import hu.syntaxterror.backend.user.model.domain.UserEntity;

public record UserDto(
        Long id,
        String userType,
        String firstName,
        String lastName,
        String email,
        String phoneNumber
) {
    public UserDto(UserEntity entity) {
        this(entity.getId(), entity.getUserType().toString(), entity.getFirstName(), entity.getLastName(), entity.getEmail(), entity.getPhoneNumber());
    }
}
