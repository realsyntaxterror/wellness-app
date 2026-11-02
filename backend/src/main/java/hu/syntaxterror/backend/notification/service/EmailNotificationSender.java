package hu.syntaxterror.backend.notification.service;

import hu.syntaxterror.backend.notification.config.NotificationProperties;
import hu.syntaxterror.backend.notification.model.dto.BookingNotificationDto;
import hu.syntaxterror.backend.notification.model.dto.NotificationMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
@ConditionalOnProperty(prefix = "app.notification", name = "mode", havingValue = "email")
public class EmailNotificationSender implements NotificationSender {

    private final JavaMailSender mailSender;
    private final NotificationMessageBuilder messageBuilder;
    private final NotificationProperties properties;

    @Override
    public void send(BookingNotificationDto notification) {
        NotificationMessage message = messageBuilder.build(notification);

        SimpleMailMessage mail = new SimpleMailMessage();
        mail.setFrom(properties.from());
        mail.setTo(notification.recipientEmail());
        mail.setSubject(message.subject());
        mail.setText(message.body());

        try {
            mailSender.send(mail);
        } catch (RuntimeException e) {
            log.error("Az email kiküldése sikertelen, címzett: {}", notification.recipientEmail(), e);
        }
    }
}
