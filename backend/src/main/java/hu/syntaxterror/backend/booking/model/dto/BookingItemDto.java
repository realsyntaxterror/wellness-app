package hu.syntaxterror.backend.booking.model.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record BookingItemDto(
        Long id,
        Long serviceSessionId,
        String serviceName,
        Long servicerId,
        String servicerName,
        LocalDate sessionDate,
        LocalTime startTime,
        String status
) {
}
