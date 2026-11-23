package hu.syntaxterror.backend.user.model.dto;

public record CreateUserDto(
        String firstName,
        String lastName,
        String email,
        String phoneNumber
) {
}
