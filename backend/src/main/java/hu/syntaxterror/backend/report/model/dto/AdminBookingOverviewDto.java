package hu.syntaxterror.backend.report.model.dto;

import java.time.LocalDate;
import java.time.LocalTime;


public record AdminBookingOverviewDto(
        Long bookingId,
        String clientName,
        String serviceName,
        String servicerName,
        LocalDate sessionDate,
        LocalTime startTime,
        String status
) {
}
