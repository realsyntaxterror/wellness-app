package hu.syntaxterror.backend.calendar;

import hu.syntaxterror.backend.booking.model.domain.BookingItemEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Map;

@Component
public class CalendarEventFactory {
    private final CalendarProperties properties;
    public CalendarEventFactory(CalendarProperties properties) { this.properties = properties; }

    public Map<String, Object> event(BookingItemEntity item, String id) {
        var session = item.getServiceSession();
        var start = session.getSessionDate().atTime(session.getStartTime()).atZone(ZoneId.of(properties.zone()));
        var end = start.plusMinutes(session.getDurationMinutes());
        return Map.of("id", id, "összefoglaló", session.getService().getName(),
                "leírás", "Wellness booking #" + item.getId(),
                "kezdés", Map.of("dátum", start.toOffsetDateTime().toString(), "idő", properties.zone()),
                "vége", Map.of("dátum", end.toOffsetDateTime().toString(), "idő", properties.zone()));
    }

    public String addLink(BookingItemEntity item) {
        var session = item.getServiceSession();
        var start = session.getSessionDate().atTime(session.getStartTime()).atZone(ZoneId.of(properties.zone()));
        var format = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss'Z'").withZone(ZoneId.of("UTC"));
        return UriComponentsBuilder.fromUriString("https://calendar.google.com/calendar/render")
                .queryParam("action", "TEMPLATE").queryParam("text", "{title}")
                .queryParam("dates", "{dates}").queryParam("ctz", "{zone}")
                .encode().buildAndExpand(Map.of("title", session.getService().getName(), "dates",
                        format.format(start) + "/" + format.format(start.plusMinutes(session.getDurationMinutes())),
                        "zone", properties.zone())).toUriString();
    }
}
