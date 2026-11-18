package hu.syntaxterror.backend.booking.model.dto;

import java.util.List;

public record CreateUserBookingDto(
        String note,
        List<CreateBookingItemDto> items
) {
}
