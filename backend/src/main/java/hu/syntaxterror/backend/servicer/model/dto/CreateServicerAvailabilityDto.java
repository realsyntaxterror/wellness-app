package hu.syntaxterror.backend.servicer.model.dto;

import java.time.DayOfWeek;
import java.time.LocalTime;

public record CreateServicerAvailabilityDto(
        Long servicerId,
        DayOfWeek dayOfWeek,
        LocalTime startTime,
        LocalTime endTime
) {
}
