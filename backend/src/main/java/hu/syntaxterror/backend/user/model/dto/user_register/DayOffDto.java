package hu.syntaxterror.backend.user.model.dto.user_register;

import java.time.LocalDate;

public record DayOffDto(
        LocalDate dayOffDate,
        String reason
) {
}
