package hu.syntaxterror.backend.notification.model.dto;

public record NotificationMessage(
        String subject,
        String body
) {
}
