package hu.syntaxterror.backend.booking.model.dto;

public record CreateBookingItemDto(
        Long serviceSessionId,
        Long preferredServicerId
) {
}
