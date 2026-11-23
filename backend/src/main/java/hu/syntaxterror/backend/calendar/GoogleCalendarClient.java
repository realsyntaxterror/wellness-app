package hu.syntaxterror.backend.calendar;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.util.UriComponentsBuilder;
import java.net.URI;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;

@Component
public class GoogleCalendarClient {
    private final RestClient http;
    private final CalendarProperties properties;
    @Autowired
    public GoogleCalendarClient(CalendarProperties properties) {
        this(properties, createHttpClient());
    }

    GoogleCalendarClient(CalendarProperties properties, RestClient http) {
        this.properties = properties;
        this.http = http;
    }

    private static RestClient createHttpClient() {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);
        factory.setReadTimeout(10000);
        return RestClient.builder().requestFactory(factory).build();
    }

    public Map<?, ?> exchange(String code, String verifier) {
        return token(Map.of("grant_type", "authorization_code", "code", code,
                "redirect_uri", properties.redirectUri(), "code_verifier", verifier));
    }

    public String accessToken(String refreshToken) {
        return (String) token(Map.of("grant_type", "refresh_token", "refresh_token", refreshToken)).get("access_token");
    }

    private Map<?, ?> token(Map<String, String> values) {
        var form = new LinkedMultiValueMap<String, String>();
        values.forEach(form::add);
        form.add("client_id", properties.clientId());
        form.add("client_secret", properties.clientSecret());
        return http.post().uri("https://oauth2.googleapis.com/token").contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(form).retrieve().body(Map.class);
    }

    public String checkCalendar(String token, String calendar) {
        Map<?, ?> result = http.get().uri(UriComponentsBuilder.fromUriString("https://www.googleapis.com/calendar/v3/users/me/calendarList")
                .pathSegment(calendar).build().encode().toUri()).headers(h -> h.setBearerAuth(token))
                .retrieve().body(Map.class);
        if (result == null || !("owner".equals(result.get("accessRole")) || "writer".equals(result.get("accessRole"))))
            throw new IllegalArgumentException("A naptárnak módosíthatónak kell lennie és benne kell lennie a Google fiókodban");
        return (String) result.get("id");
    }

    public void upsert(String token, String calendar, String id, Map<String, Object> event) {
        try {
            http.put().uri(events(calendar, id)).headers(h -> h.setBearerAuth(token)).body(event).retrieve().toBodilessEntity();
        } catch (RestClientResponseException e) {
            if (e.getStatusCode().value() != 404) throw e;
            try {
                http.post().uri(events(calendar, null)).headers(h -> h.setBearerAuth(token)).body(event).retrieve().toBodilessEntity();
            } catch (RestClientResponseException conflict) {
                if (conflict.getStatusCode().value() != 409) throw conflict;
                http.put().uri(events(calendar, id)).headers(h -> h.setBearerAuth(token)).body(event).retrieve().toBodilessEntity();
            }
        }
    }

    public void delete(String token, String calendar, String id) {
        try {
            http.delete().uri(events(calendar, id)).headers(h -> h.setBearerAuth(token)).retrieve().toBodilessEntity();
        } catch (RestClientResponseException e) {
            if (e.getStatusCode().value() != 404 && e.getStatusCode().value() != 410) throw e;
        }
    }

    private URI events(String calendar, String id) {
        var builder = UriComponentsBuilder.fromUriString("https://www.googleapis.com/calendar/v3/calendars")
                .pathSegment(calendar, "events");
        if (id != null) builder.pathSegment(id);
        return builder.build().encode().toUri();
    }
}
