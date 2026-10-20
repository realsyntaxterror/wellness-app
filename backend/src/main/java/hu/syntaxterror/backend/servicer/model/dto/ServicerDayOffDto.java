package hu.syntaxterror.backend.servicer.model.dto;

import java.time.LocalDate;

public record ServicerDayOffDto(
        Long id,
        Long servicerId,
        LocalDate dayOffDate,
        String reason
) {
}
