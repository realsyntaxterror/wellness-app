package hu.syntaxterror.backend.calendar;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class CalendarSyncWorker {
    private final CalendarSyncService sync;
    private final CalendarProperties properties;
    public CalendarSyncWorker(CalendarSyncService sync, CalendarProperties properties) {
        this.sync = sync; this.properties = properties;
    }
    @Scheduled(fixedDelayString = "${app.google-calendar.poll-delay:10000}")
    public void poll() {
        if (!properties.enabled()) return;
        for (int i = 0; i < 20 && sync.processNext(); i++) {}
    }
}
