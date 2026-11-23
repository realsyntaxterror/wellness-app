package hu.syntaxterror.backend.notification.service;

import hu.syntaxterror.backend.booking.model.domain.BookingEntity;
import hu.syntaxterror.backend.booking.model.domain.BookingItemEntity;
import hu.syntaxterror.backend.catalog.model.domain.ServiceSessionEntity;
import hu.syntaxterror.backend.notification.config.NotificationProperties;
import hu.syntaxterror.backend.notification.model.dto.BookingNotificationDto;
import hu.syntaxterror.backend.notification.model.dto.NotificationType;
import hu.syntaxterror.backend.notification.model.dto.RecipientRole;
import hu.syntaxterror.backend.user.model.domain.UserEntity;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingNotificationService {

    private final NotificationSender notificationSender;
    private final NotificationProperties properties;

    public void notifyBookingCreated(BookingEntity booking) {
        List<BookingNotificationDto> notifications = booking.getItems().stream()
                .map(item -> toClientNotification(NotificationType.BOOKING_CONFIRMED, item, null, null))
                .toList();
        dispatch(notifications);
    }

    public void notifyCancelledByClient(BookingEntity booking) {
        List<BookingNotificationDto> notifications = new ArrayList<>();
        for (BookingItemEntity item : booking.getItems()) {
            notifications.add(toClientNotification(NotificationType.BOOKING_CANCELLED_BY_CLIENT, item, null, null));
            if (item.getServicer() != null) {
                notifications.add(toServicerNotification(NotificationType.BOOKING_CANCELLED_BY_CLIENT, item, null, null));
            }
        }
        dispatch(notifications);
    }

    public void notifyCancelledByServicer(BookingItemEntity item) {
        dispatch(List.of(toClientNotification(NotificationType.BOOKING_CANCELLED_BY_SERVICER, item, null, null)));
    }

    public void notifyModified(BookingItemEntity item, LocalDate previousDate, LocalTime previousStartTime) {
        List<BookingNotificationDto> notifications = new ArrayList<>();
        notifications.add(toClientNotification(NotificationType.BOOKING_MODIFIED, item, previousDate, previousStartTime));
        if (item.getServicer() != null) {
            notifications.add(toServicerNotification(NotificationType.BOOKING_MODIFIED, item, previousDate, previousStartTime));
        }
        dispatch(notifications);
    }

    private BookingNotificationDto toClientNotification(NotificationType type, BookingItemEntity item,
                                                        LocalDate previousDate, LocalTime previousStartTime) {
        UserEntity client = item.getBooking().getClient();
        return toNotification(type, RecipientRole.CLIENT, client, item, previousDate, previousStartTime);
    }

    private BookingNotificationDto toServicerNotification(NotificationType type, BookingItemEntity item,
                                                          LocalDate previousDate, LocalTime previousStartTime) {
        return toNotification(type, RecipientRole.SERVICER, item.getServicer(), item, previousDate, previousStartTime);
    }

    private BookingNotificationDto toNotification(NotificationType type, RecipientRole role, UserEntity recipient,
                                                  BookingItemEntity item, LocalDate previousDate,
                                                  LocalTime previousStartTime) {
        ServiceSessionEntity session = item.getServiceSession();
        UserEntity client = item.getBooking().getClient();
        UserEntity servicer = item.getServicer();

        return new BookingNotificationDto(
                type,
                role,
                recipient.getEmail(),
                fullName(recipient),
                fullName(client),
                session.getService().getName(),
                servicer != null ? fullName(servicer) : null,
                session.getSessionDate(),
                session.getStartTime(),
                previousDate,
                previousStartTime,
                item.getBooking().getNote(),
                modificationLink(item.getBooking()),
                rebookingLink(session)
        );
    }

    private String modificationLink(BookingEntity booking) {
        return properties.frontendBaseUrl() + "/booking/" + booking.getModificationToken();
    }

    private String rebookingLink(ServiceSessionEntity session) {
        return properties.frontendBaseUrl() + "/rebook?serviceId=" + session.getService().getId();
    }

    private String fullName(UserEntity user) {
        return user.getFirstName() + " " + user.getLastName();
    }

    private void dispatch(List<BookingNotificationDto> notifications) {
        Runnable sendAll = () -> notifications.forEach(notificationSender::send);

        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    sendAll.run();
                }
            });
        } else {
            sendAll.run();
        }
    }
}
