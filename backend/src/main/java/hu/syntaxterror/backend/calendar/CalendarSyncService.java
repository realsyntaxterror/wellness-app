package hu.syntaxterror.backend.calendar;

import hu.syntaxterror.backend.booking.model.domain.BookingItemEntity;
import hu.syntaxterror.backend.booking.model.domain.BookingItemStatus;
import hu.syntaxterror.backend.booking.repository.BookingItemRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;

@Service
public class CalendarSyncService {
    private final JdbcTemplate jdbc;
    private final GoogleCalendarClient google;
    private final CalendarTokenCipher cipher;
    private final CalendarEventFactory events;
    private final BookingItemRepository items;
    private final CalendarProperties properties;

    public CalendarSyncService(JdbcTemplate jdbc, GoogleCalendarClient google, CalendarTokenCipher cipher,
            CalendarEventFactory events, BookingItemRepository items, CalendarProperties properties) {
        this.jdbc = jdbc; this.google = google; this.cipher = cipher;
        this.events = events; this.items = items; this.properties = properties;
    }

    public record Connection(long owner, String calendar, String encryptedToken, String namespace) { }
    public record Status(boolean enabled, boolean connected, String calendarId, long pending, long failing) { }

    public List<Connection> connections() {
        return jdbc.query("SELECT * FROM google_calendar_connections ORDER BY owner_id FOR UPDATE",
                (rs, row) -> new Connection(rs.getLong("owner_id"), rs.getString("calendar_id"),
                        rs.getString("refresh_token"), rs.getString("namespace")));
    }

    public Status status(long owner) {
        var calendars = jdbc.queryForList("SELECT calendar_id FROM google_calendar_connections WHERE owner_id=?", String.class, owner);
        String filter = owner == 0 ? "" : " JOIN booking_items b ON b.id=j.item_id WHERE b.servicer_id=" + owner;
        Long pending = jdbc.queryForObject("SELECT count(*) FROM google_calendar_jobs j" + filter, Long.class);
        Long failing = jdbc.queryForObject("SELECT count(*) FROM google_calendar_jobs j" + filter
                + (owner == 0 ? " WHERE" : " AND") + " j.attempts>0", Long.class);
        return new Status(properties.enabled(), !calendars.isEmpty(), calendars.isEmpty() ? null : calendars.getFirst(), pending, failing);
    }

    @Transactional
    public void connect(long owner, String calendar, String refreshToken, String accessToken) {
        calendar = google.checkCalendar(accessToken, calendar);
        if (jdbc.queryForObject("SELECT count(*) FROM google_calendar_connections WHERE owner_id=?", Long.class, owner) > 0)
            throw new IllegalArgumentException("Válaszd le az előző naptárat mielőtt újat kapcsolsz hozzá");
        jdbc.update("INSERT INTO google_calendar_connections VALUES (?, ?, ?, ?)", owner, calendar,
                cipher.encrypt(refreshToken), UUID.randomUUID().toString().replace("-", ""));
        jdbc.update("INSERT INTO google_calendar_jobs(item_id) SELECT b.id FROM booking_items b JOIN service_sessions s ON s.id=b.service_session_id "
                + "WHERE b.status='CONFIRMED' AND s.session_date>=CURRENT_DATE AND (?=0 OR b.servicer_id=?) ON CONFLICT DO NOTHING", owner, owner);
    }

    @Transactional
    public void disconnect(long owner) {
        var connection = connections().stream().filter(c -> c.owner() == owner).findFirst();
        if (connection.isEmpty()) return;
        var c = connection.get();
        var mappings = jdbc.queryForList("SELECT event_id FROM google_calendar_events WHERE owner_id=?", String.class, owner);
        if (!mappings.isEmpty()) {
            String token = google.accessToken(cipher.decrypt(c.encryptedToken()));
            for (String id : mappings) google.delete(token, c.calendar(), id);
        }
        jdbc.update("DELETE FROM google_calendar_events WHERE owner_id=?", owner);
        jdbc.update("DELETE FROM google_calendar_connections WHERE owner_id=?", owner);
    }

    public void enqueue(BookingItemEntity item) {
        if (!properties.enabled()) return;
        jdbc.update("INSERT INTO google_calendar_jobs(item_id) VALUES (?) ON CONFLICT(item_id) DO UPDATE SET attempts=0, next_attempt=now()", item.getId());
    }

    @Transactional
    public boolean processNext() {
        var jobs = jdbc.queryForList("SELECT item_id FROM google_calendar_jobs WHERE next_attempt<=now() ORDER BY next_attempt LIMIT 1 FOR UPDATE SKIP LOCKED", Long.class);
        if (jobs.isEmpty()) return false;
        long id = jobs.getFirst();
        try {
            reconcile(items.findById(id).orElseThrow());
            jdbc.update("DELETE FROM google_calendar_jobs WHERE item_id=?", id);
        } catch (RuntimeException e) {
            jdbc.update("UPDATE google_calendar_jobs SET attempts=attempts+1, next_attempt=now() + LEAST(3600, 30 * power(2, LEAST(attempts,7))) * interval '1 second' WHERE item_id=?", id);
        }
        return true;
    }

    private void reconcile(BookingItemEntity item) {
        for (var c : connections()) {
            boolean desired = item.getStatus() == BookingItemStatus.CONFIRMED
                    && (c.owner() == 0 || (item.getServicer() != null && c.owner() == item.getServicer().getId()));
            var previous = jdbc.queryForList("SELECT event_id FROM google_calendar_events WHERE item_id=? AND owner_id=?", String.class, item.getId(), c.owner());
            if (!desired && previous.isEmpty()) continue;
            String token = google.accessToken(cipher.decrypt(c.encryptedToken()));
            if (desired) {
                String eventId = "a" + c.namespace() + Long.toHexString(item.getId());
                google.upsert(token, c.calendar(), eventId, events.event(item, eventId));
                jdbc.update("INSERT INTO google_calendar_events VALUES (?, ?, ?) ON CONFLICT DO NOTHING", item.getId(), c.owner(), eventId);
            } else {
                google.delete(token, c.calendar(), previous.getFirst());
                jdbc.update("DELETE FROM google_calendar_events WHERE item_id=? AND owner_id=?", item.getId(), c.owner());
            }
        }
    }
}
