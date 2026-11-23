package hu.syntaxterror.backend.notification.service;

import hu.syntaxterror.backend.notification.model.dto.BookingNotificationDto;

public interface NotificationSender {

    void send(BookingNotificationDto notification);
}
