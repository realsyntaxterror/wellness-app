package hu.syntaxterror.backend.calendar;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app.google-calendar")
public record CalendarProperties(boolean enabled, String clientId, String clientSecret,
        String redirectUri, String frontendUrl, String encryptionKey, String zone) {
}
