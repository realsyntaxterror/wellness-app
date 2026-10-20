package hu.syntaxterror.backend.booking.model.dto;

import java.time.LocalDateTime;
import java.util.List;

public record BookingDto(
        Long id,
        Long clientId,
        String note,
        String status,
        LocalDateTime createdAt,
        List<BookingItemDto> items
) {
}
