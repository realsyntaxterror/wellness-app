package hu.syntaxterror.backend.notification.service;

import hu.syntaxterror.backend.notification.model.dto.BookingNotificationDto;
import hu.syntaxterror.backend.notification.model.dto.NotificationMessage;
import hu.syntaxterror.backend.notification.model.dto.RecipientRole;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;

@Component
public class NotificationMessageBuilder {

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("yyyy. MM. dd.");
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("HH:mm");
    private static final String NO_SERVICER = "Még nincs kijelölve";

    public NotificationMessage build(BookingNotificationDto n) {
        return switch (n.type()) {
            case BOOKING_CONFIRMED -> confirmed(n);
            case BOOKING_CANCELLED_BY_CLIENT -> cancelledByClient(n);
            case BOOKING_CANCELLED_BY_SERVICER -> cancelledByServicer(n);
            case BOOKING_MODIFIED -> modified(n);
        };
    }

    private NotificationMessage confirmed(BookingNotificationDto n) {
        String body = greeting(n)
                + "A foglalásod sikeresen rögzítettük.\n\n"
                + details(n)
                + modificationFooter(n);
        return new NotificationMessage("Sikeres foglalás - " + n.serviceName(), body);
    }

    private NotificationMessage cancelledByClient(BookingNotificationDto n) {
        if (n.recipientRole() == RecipientRole.SERVICER) {
            String body = greeting(n)
                    + n.clientName() + " lemondta az alábbi foglalását:\n\n"
                    + details(n);
            return new NotificationMessage("Lemondott foglalás - " + n.serviceName(), body);
        }
        String body = greeting(n)
                + "A foglalásodat lemondtuk.\n\n"
                + details(n);
        return new NotificationMessage("Foglalás lemondva - " + n.serviceName(), body);
    }

    private NotificationMessage cancelledByServicer(BookingNotificationDto n) {
        String body = greeting(n)
                + "Sajnálattal értesítünk, hogy a szolgáltató lemondta az alábbi időpontot:\n\n"
                + details(n)
                + "\nÚj időpontot itt foglalhatsz: " + n.rebookingLink() + "\n";
        return new NotificationMessage("A szolgáltató lemondta az időpontot - " + n.serviceName(), body);
    }

    private NotificationMessage modified(BookingNotificationDto n) {
        String previous = "Korábbi időpont: " + formatDateTime(n.previousDate(), n.previousStartTime()) + "\n";
        String intro = n.recipientRole() == RecipientRole.SERVICER
                ? n.clientName() + " módosította a foglalását.\n\n"
                : "A foglalásod időpontja módosult.\n\n";
        String body = greeting(n)
                + intro
                + previous
                + details(n)
                + (n.recipientRole() == RecipientRole.CLIENT ? modificationFooter(n) : "");
        return new NotificationMessage("Foglalás módosítva - " + n.serviceName(), body);
    }

    private String greeting(BookingNotificationDto n) {
        return "Kedves " + n.recipientName() + "!\n\n";
    }

    private String details(BookingNotificationDto n) {
        StringBuilder sb = new StringBuilder();
        sb.append("Szolgáltatás: ").append(n.serviceName()).append("\n");
        sb.append("Szolgáltató: ").append(n.servicerName() != null ? n.servicerName() : NO_SERVICER).append("\n");
        sb.append("Időpont: ").append(formatDateTime(n.sessionDate(), n.startTime())).append("\n");
        if (n.note() != null && !n.note().isBlank()) {
            sb.append("Megjegyzés: ").append(n.note()).append("\n");
        }
        return sb.toString();
    }

    private String modificationFooter(BookingNotificationDto n) {
        if (n.modificationLink() == null) {
            return "";
        }
        return "\nFoglalás módosítása vagy lemondása: " + n.modificationLink() + "\n"
                + "Hozzáadás a Google Naptárhoz: " + n.modificationLink() + "/calendar\n";
    }

    private String formatDateTime(LocalDate date, LocalTime time) {
        return date.format(DATE_FORMAT) + " " + time.format(TIME_FORMAT);
    }
}
