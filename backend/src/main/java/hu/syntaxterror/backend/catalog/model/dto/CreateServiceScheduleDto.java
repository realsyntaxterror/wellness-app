package hu.syntaxterror.backend.catalog.model.dto;

import java.time.DayOfWeek;
import java.time.LocalTime;

public record CreateServiceScheduleDto(
        Long serviceId,
        DayOfWeek dayOfWeek,
        LocalTime startTime,
        Integer durationMinutes
) {
}
