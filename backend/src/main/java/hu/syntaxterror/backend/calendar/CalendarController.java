package hu.syntaxterror.backend.calendar;

import hu.syntaxterror.backend.booking.model.domain.BookingItemStatus;
import hu.syntaxterror.backend.booking.repository.BookingRepository;
import hu.syntaxterror.backend.user.model.domain.UserType;
import hu.syntaxterror.backend.user.repository.UserRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;
import org.springframework.transaction.annotation.Transactional;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.Principal;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class CalendarController {
    private final CalendarProperties properties;
    private final CalendarSyncService sync;
    private final GoogleCalendarClient google;
    private final UserRepository users;
    private final BookingRepository bookings;
    private final CalendarEventFactory events;
    private static final String SESSION_KEY = "google-calendar-consent";
    private record Consent(String state, String verifier, long userId, long owner, String calendar, Instant expires)
            implements java.io.Serializable { }

    public CalendarController(CalendarProperties properties, CalendarSyncService sync, GoogleCalendarClient google,
            UserRepository users, BookingRepository bookings, CalendarEventFactory events) {
        this.properties = properties; this.sync = sync; this.google = google;
        this.users = users; this.bookings = bookings; this.events = events;
    }

    private long owner(Principal principal, boolean shared) {
        if (principal == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        var user = users.findByEmail(principal.getName()).orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN));
        if (shared ? user.getUserType() != UserType.ADMIN : user.getUserType() != UserType.SERVICER)
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return shared ? 0 : user.getId();
    }

    @GetMapping("/calendar/status")
    public CalendarSyncService.Status status(Principal principal, @RequestParam(defaultValue = "false") boolean shared) {
        return sync.status(owner(principal, shared));
    }

    @PostMapping("/calendar/connect")
    public Map<String, String> connect(Principal principal, HttpSession session,
            @RequestHeader(value="Origin", required=false) String origin,
            @RequestParam(defaultValue = "false") boolean shared, @RequestParam(defaultValue = "primary") String calendarId) throws Exception {
        checkOrigin(origin);
        long target = owner(principal, shared);
        if (!properties.enabled()) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Google Calendar is disabled");
        if (calendarId.isBlank() || calendarId.length()>1024) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        var user = users.findByEmail(principal.getName()).orElseThrow();
        String state = random(), verifier = random();
        session.setAttribute(SESSION_KEY, new Consent(state, verifier, user.getId(), target, calendarId, Instant.now().plusSeconds(600)));
        String challenge = Base64.getUrlEncoder().withoutPadding().encodeToString(MessageDigest.getInstance("SHA-256")
                .digest(verifier.getBytes(StandardCharsets.US_ASCII)));
        String url = UriComponentsBuilder.fromUriString("https://accounts.google.com/o/oauth2/v2/auth")
                .queryParam("client_id", properties.clientId()).queryParam("redirect_uri", properties.redirectUri())
                .queryParam("response_type", "code").queryParam("scope", "https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.calendarlist.readonly")
                .queryParam("access_type", "offline").queryParam("prompt", "consent").queryParam("state", state)
                .queryParam("code_challenge", challenge).queryParam("code_challenge_method", "S256").build().encode().toUriString();
        return Map.of("url", url);
    }

    @GetMapping("/calendar/callback")
    public ResponseEntity<Void> callback(Principal principal, HttpSession session,
            @RequestParam(required=false) String state, @RequestParam(required=false) String code,
            @RequestParam(required=false) String error) {
        var consent = (Consent) session.getAttribute(SESSION_KEY);
        session.removeAttribute(SESSION_KEY);
        if (consent == null || state == null || !MessageDigest.isEqual(consent.state().getBytes(StandardCharsets.UTF_8), state.getBytes(StandardCharsets.UTF_8))
                || consent.expires().isBefore(Instant.now())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rossz vagy lejárt hozzáférési adatok");
        long target = owner(principal, consent.owner()==0);
        var user = users.findByEmail(principal.getName()).orElseThrow();
        if (target != consent.owner() || user.getId() != consent.userId()) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        String outcome = "denied";
        if (error == null && code != null) {
            try {
                var tokens = google.exchange(code, consent.verifier());
                Object granted = tokens.get("scope");
                if (!(granted instanceof String scopes) || !List.of(scopes.split(" "))
                        .contains("https://www.googleapis.com/auth/calendar.events"))
                    throw new IllegalArgumentException("Az eseményhez nincs hozzáférésed");
                String refresh = (String) tokens.get("refresh_token");
                if (refresh == null || refresh.isBlank()) throw new IllegalArgumentException("Hiányzó offline hozzáférés");
                sync.connect(target, consent.calendar(), refresh, (String) tokens.get("access_token"));
                outcome = "connected";
            } catch (RuntimeException e) { outcome = "failed"; }
        }
        return ResponseEntity.status(HttpStatus.SEE_OTHER).location(URI.create(properties.frontendUrl() + "/calendar?result=" + outcome)).build();
    }

    @DeleteMapping("/calendar/connection")
    public void disconnect(Principal principal, @RequestHeader(value="Origin", required=false) String origin,
            @RequestParam(defaultValue="false") boolean shared) {
        checkOrigin(origin);
        sync.disconnect(owner(principal, shared));
    }

    public record AddLink(long itemId, String serviceName, String url) { }

    @GetMapping("/public/bookings/{token}/calendar-links")
    @Transactional(readOnly=true)
    public List<AddLink> links(@PathVariable String token) {
        var booking = bookings.findByModificationToken(token).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        return booking.getItems().stream().filter(i -> i.getStatus()== BookingItemStatus.CONFIRMED)
                .map(i -> new AddLink(i.getId(), i.getServiceSession().getService().getName(), events.addLink(i))).toList();
    }

    private void checkOrigin(String origin) {
        if (!properties.frontendUrl().equals(origin)) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "A forrás nem megbízható");
    }

    private String random() {
        byte[] bytes = new byte[32]; new SecureRandom().nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
