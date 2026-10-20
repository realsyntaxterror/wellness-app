package hu.syntaxterror.backend.notification.model.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record BookingNotificationDto(
        String recipientEmail,
        String serviceName,
        String servicerName,
        LocalDate sessionDate,
        LocalTime startTime,
        String note
) {
}
