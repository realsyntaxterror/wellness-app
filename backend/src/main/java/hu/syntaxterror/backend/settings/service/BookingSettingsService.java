package hu.syntaxterror.backend.settings.service;

import hu.syntaxterror.backend.settings.model.domain.BookingSettingsEntity;
import hu.syntaxterror.backend.settings.repository.BookingSettingsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class BookingSettingsService {

    private static final int DEFAULT_MAX_ADVANCE_BOOKING_DAYS = 60;

    private final BookingSettingsRepository bookingSettingsRepository;

    public int getMaxAdvanceBookingDays() {
        return bookingSettingsRepository.findAll().stream()
                .findFirst()
                .map(BookingSettingsEntity::getMaxAdvanceBookingDays)
                .orElse(DEFAULT_MAX_ADVANCE_BOOKING_DAYS);
    }

    public BookingSettingsEntity updateMaxAdvanceBookingDays(int days) {
        BookingSettingsEntity settings = bookingSettingsRepository.findAll().stream()
                .findFirst()
                .orElseGet(() -> BookingSettingsEntity.builder().maxAdvanceBookingDays(days).build());
        settings.setMaxAdvanceBookingDays(days);
        return bookingSettingsRepository.save(settings);
    }
}
