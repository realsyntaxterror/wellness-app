package hu.syntaxterror.backend.user.model.dto;

public record UserDto(
        Long id,
        String userType,
        String firstName,
        String lastName,
        String email,
        String phoneNumber
) {
}
