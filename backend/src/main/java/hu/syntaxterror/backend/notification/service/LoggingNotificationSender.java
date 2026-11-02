package hu.syntaxterror.backend.notification.service;

import hu.syntaxterror.backend.notification.model.dto.BookingNotificationDto;
import hu.syntaxterror.backend.notification.model.dto.NotificationMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
@ConditionalOnProperty(prefix = "app.notification", name = "mode", havingValue = "logging", matchIfMissing = true)
public class LoggingNotificationSender implements NotificationSender {

    private final NotificationMessageBuilder messageBuilder;

    @Override
    public void send(BookingNotificationDto notification) {
        NotificationMessage message = messageBuilder.build(notification);
        log.info("[értesítés] címzett: {}, tárgy: {}\n{}",
                notification.recipientEmail(), message.subject(), message.body());
    }
}
