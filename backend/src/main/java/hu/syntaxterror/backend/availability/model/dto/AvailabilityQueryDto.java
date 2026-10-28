package hu.syntaxterror.backend.availability.model.dto;

import java.time.LocalDate;

public record AvailabilityQueryDto(
        Long serviceId,
        Long preferredServicerId,
        LocalDate from,
        LocalDate to
) {
}
