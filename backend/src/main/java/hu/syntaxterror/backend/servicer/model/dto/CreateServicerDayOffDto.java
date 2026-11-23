package hu.syntaxterror.backend.servicer.model.dto;

import java.time.LocalDate;

public record CreateServicerDayOffDto(
        Long servicerId,
        LocalDate dayOffDate,
        String reason
) {
}
