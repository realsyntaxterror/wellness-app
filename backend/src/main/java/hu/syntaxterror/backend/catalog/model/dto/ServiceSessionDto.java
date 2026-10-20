package hu.syntaxterror.backend.catalog.model.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record ServiceSessionDto(
        Long id,
        Long serviceId,
        Long servicerId,
        LocalDate sessionDate,
        LocalTime startTime,
        Integer durationMinutes,
        Integer capacity,
        boolean extraordinary
) {
}
