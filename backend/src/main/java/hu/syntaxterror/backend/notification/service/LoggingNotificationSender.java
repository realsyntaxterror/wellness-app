package hu.syntaxterror.backend.notification.service;

import hu.syntaxterror.backend.notification.model.dto.BookingNotificationDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;


@Slf4j
@Service
public class LoggingNotificationSender implements NotificationSender {

    @Override
    public void sendBookingConfirmation(BookingNotificationDto notification) {
        log.info("[értesítés]foglalás megerősítve {}: {} -val/vel {} az alábbi időpontban {} {}",
                notification.recipientEmail(), notification.serviceName(), notification.servicerName(),
                notification.sessionDate(), notification.startTime());
    }

    @Override
    public void sendBookingChanged(BookingNotificationDto notification, String modificationLink) {
        log.info("[értesítés]foglalás módosítva, értesítés {}: {} -val/vel {} az alábbi időpontban {} ({})",
                notification.recipientEmail(), notification.serviceName(), notification.servicerName(),
                notification.sessionDate(), notification.startTime(), modificationLink);
    }
}
