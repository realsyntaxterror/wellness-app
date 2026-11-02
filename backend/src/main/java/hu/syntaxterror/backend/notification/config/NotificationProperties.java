package hu.syntaxterror.backend.notification.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.notification")
public record NotificationProperties(
        String mode,
        String from,
        String frontendBaseUrl
) {
}
