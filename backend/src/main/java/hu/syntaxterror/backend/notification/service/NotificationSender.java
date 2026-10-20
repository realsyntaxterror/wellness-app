package hu.syntaxterror.backend.notification.service;

import hu.syntaxterror.backend.notification.model.dto.BookingNotificationDto;

public interface NotificationSender {

    void sendBookingConfirmation(BookingNotificationDto notification);

    void sendBookingChanged(BookingNotificationDto notification, String modificationLink);
}
