package hu.syntaxterror.backend.availability.model.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record AvailableSlotDto(
        Long serviceSessionId,
        LocalDate sessionDate,
        LocalTime startTime,
        Integer durationMinutes,
        Long servicerId,
        String servicerName,
        Integer remainingCapacity
) {
}
