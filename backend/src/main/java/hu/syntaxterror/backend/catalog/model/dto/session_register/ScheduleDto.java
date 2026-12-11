package hu.syntaxterror.backend.catalog.model.dto.session_register;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.DayOfWeek;
import java.time.LocalTime;

public record ScheduleDto (
        DayOfWeek dayOfWeek,
        LocalTime startTime,

        @NotNull
        @Positive
        Integer durationMinutes
) {
}
