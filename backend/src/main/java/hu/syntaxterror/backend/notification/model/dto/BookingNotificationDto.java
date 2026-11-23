package hu.syntaxterror.backend.notification.model.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record BookingNotificationDto(
        NotificationType type,
        RecipientRole recipientRole,
        String recipientEmail,
        String recipientName,
        String clientName,
        String serviceName,
        String servicerName,
        LocalDate sessionDate,
        LocalTime startTime,
        LocalDate previousDate,
        LocalTime previousStartTime,
        String note,
        String modificationLink,
        String rebookingLink
) {
}
