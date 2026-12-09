package hu.syntaxterror.backend.availability.service;

import hu.syntaxterror.backend.availability.model.dto.AvailabilityQueryDto;
import hu.syntaxterror.backend.availability.model.dto.AvailableSlotDto;
import hu.syntaxterror.backend.booking.model.domain.BookingItemStatus;
import hu.syntaxterror.backend.booking.repository.BookingItemRepository;
import hu.syntaxterror.backend.catalog.model.domain.ServiceSessionEntity;
import hu.syntaxterror.backend.catalog.repository.ServiceSessionRepository;
import hu.syntaxterror.backend.holiday.service.HolidayService;
import hu.syntaxterror.backend.servicer.service.ServicerService;
import hu.syntaxterror.backend.settings.service.BookingSettingsService;
import hu.syntaxterror.backend.user.model.domain.UserEntity;
import hu.syntaxterror.backend.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AvailabilityService {

    private final ServiceSessionRepository serviceSessionRepository;
    private final BookingItemRepository bookingItemRepository;
    private final HolidayService holidayService;
    private final BookingSettingsService bookingSettingsService;
    private final Clock clock;
    private final UserService userService;
    private final ServicerService servicerService;

    public List<AvailableSlotDto> findAvailableSlots(AvailabilityQueryDto query) {
        LocalDate today = LocalDate.now(clock);
        LocalDate latestBookable = today.plusDays(bookingSettingsService.getMaxAdvanceBookingDays());

        LocalDate from = query.from() != null && query.from().isAfter(today) ? query.from() : today;
        LocalDate to = query.to() != null && query.to().isBefore(latestBookable) ? query.to() : latestBookable;

        return serviceSessionRepository.findAllByService_IdAndSessionDateBetween(query.serviceId(), from, to).stream()
                .filter(session -> !holidayService.isHoliday(session.getSessionDate()))
                .filter(session -> matchesPreferredServicer(session, query.preferredServicerId()))
                .filter(session -> session.getServicer() == null
                        || !servicerService.isDayOff(session.getServicer().getId(), session.getSessionDate()))
                .map(this::toAvailableSlot)
                .filter(slot -> slot.remainingCapacity() > 0)
                .toList();
    }

    private boolean matchesPreferredServicer(ServiceSessionEntity session, Long preferredServicerId) {
        if (preferredServicerId == null) {
            return true;
        }
        return session.getServicer() == null || session.getServicer().getId().equals(preferredServicerId);
    }

    private AvailableSlotDto toAvailableSlot(ServiceSessionEntity session) {
        long confirmedCount = bookingItemRepository.findAllByServiceSession_Id(session.getId()).stream()
                .filter(item -> item.getStatus() == BookingItemStatus.CONFIRMED)
                .count();

        UserEntity servicer = session.getServicer();

        return new AvailableSlotDto(
                session.getId(),
                session.getSessionDate(),
                session.getStartTime(),
                session.getDurationMinutes(),
                servicer != null ? servicer.getId() : null,
                servicer != null ? servicer.getFirstName() + " " + servicer.getLastName() : null,
                (int) (session.getCapacity() - confirmedCount)
        );
    }
}
