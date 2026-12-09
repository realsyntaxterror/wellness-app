package hu.syntaxterror.backend.user.model.dto.user_register;

import java.time.DayOfWeek;
import java.time.LocalTime;

public record AvailabilityDto(
        DayOfWeek dayOfWeek,
        LocalTime startTime,
        LocalTime endTime
) {
}
