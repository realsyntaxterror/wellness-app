package hu.syntaxterror.backend.calendar;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.context.annotation.Bean;
import org.springframework.beans.factory.InitializingBean;
import java.time.ZoneId;
import java.net.URI;
import java.util.Base64;

@Configuration
@EnableScheduling
@EnableConfigurationProperties(CalendarProperties.class)
public class CalendarConfig {
    @Bean
    InitializingBean validateCalendarConfiguration(CalendarProperties properties) {
        return () -> {
            ZoneId.of(properties.zone());
            if (!properties.enabled()) return;
            if (properties.clientId().isBlank() || properties.clientSecret().isBlank()
                    || Base64.getDecoder().decode(properties.encryptionKey()).length != 32)
                throw new IllegalStateException("A naptárnak kell a kliens azonosító és a kulcs");
            for (String url : new String[]{properties.redirectUri(), properties.frontendUrl()}) {
                var uri = URI.create(url);
                if (uri.getHost() == null || uri.getQuery() != null || uri.getFragment() != null
                        || !("https".equals(uri.getScheme()) || ("http".equals(uri.getScheme()) && "localhost".equals(uri.getHost()))))
                    throw new IllegalStateException("HTTPS url kell a naptárnak, de localhoston megy HTTP-vel");
            }
        };
    }
}
