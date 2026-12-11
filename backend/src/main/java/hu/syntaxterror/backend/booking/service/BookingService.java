package hu.syntaxterror.backend.booking.service;

import hu.syntaxterror.backend.booking.model.domain.BookingEntity;
import hu.syntaxterror.backend.booking.model.domain.BookingItemEntity;
import hu.syntaxterror.backend.booking.model.domain.BookingItemStatus;
import hu.syntaxterror.backend.booking.model.domain.BookingStatus;
import hu.syntaxterror.backend.booking.model.dto.CreateGuestBookingDto;
import hu.syntaxterror.backend.booking.model.dto.CreateBookingItemDto;
import hu.syntaxterror.backend.booking.repository.BookingItemRepository;
import hu.syntaxterror.backend.booking.repository.BookingRepository;
import hu.syntaxterror.backend.catalog.model.domain.ServiceSessionEntity;
import hu.syntaxterror.backend.catalog.repository.ServiceSessionRepository;
import hu.syntaxterror.backend.common.config.exception.BusinessException;
import hu.syntaxterror.backend.common.config.exception.NotFoundException;
import hu.syntaxterror.backend.notification.service.BookingNotificationService;
import hu.syntaxterror.backend.calendar.CalendarSyncService;
import hu.syntaxterror.backend.user.model.domain.UserEntity;
import hu.syntaxterror.backend.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final BookingItemRepository bookingItemRepository;
    private final ServiceSessionRepository serviceSessionRepository;
    private final UserService userService;
    private final BookingNotificationService notificationService;
    private final Clock clock;
    private final CalendarSyncService calendarSyncService;

    @Transactional
    public BookingEntity createBooking(CreateGuestBookingDto dto) {
        if (dto.items() == null || dto.items().isEmpty()) {
            throw new BusinessException("A foglalásban legalább egy szolgáltatásnak szerepelnie kell");
        }

        //UserEntity client = userService.getOrCreateGuestClient(dto.client());

        BookingEntity booking = BookingEntity.builder()
                //.client(client)
                .note(dto.note())
                .modificationToken(UUID.randomUUID().toString())
                .status(BookingStatus.CONFIRMED)
                .createdAt(LocalDateTime.now(clock))
                .build();

        for (CreateBookingItemDto itemDto : dto.items()) {
            booking.getItems().add(buildBookingItem(booking, itemDto));
        }

        BookingEntity saved = bookingRepository.save(booking);
        saved.getItems().forEach(calendarSyncService::enqueue);
        notificationService.notifyBookingCreated(saved);
        return saved;
    }

    private BookingItemEntity buildBookingItem(BookingEntity booking, CreateBookingItemDto itemDto) {
        ServiceSessionEntity session = serviceSessionRepository.findById(itemDto.serviceSessionId())
                .orElseThrow(() -> new NotFoundException("Szolgáltatás nem elérhető: " + itemDto.serviceSessionId()));

        assertCapacityAvailable(session);

        UserEntity servicer = resolveServicer(session, itemDto);

        return BookingItemEntity.builder()
                .booking(booking)
                .serviceSession(session)
                .servicer(servicer)
                .status(BookingItemStatus.CONFIRMED)
                .build();
    }

    private BookingItemEntity buildBookingItem(BookingEntity booking, UserEntity client, CreateBookingItemDto itemDto) {
        ServiceSessionEntity session = serviceSessionRepository.findById(itemDto.serviceSessionId())
                .orElseThrow(() -> new NotFoundException("Szolgáltatás nem elérhető: " + itemDto.serviceSessionId()));

        assertNoClientConflict(client.getId(), session, null);
        assertCapacityAvailable(session);

        UserEntity servicer = resolveServicer(session, itemDto);

        return BookingItemEntity.builder()
                .booking(booking)
                .serviceSession(session)
                .servicer(servicer)
                .status(BookingItemStatus.CONFIRMED)
                .build();
    }

    private UserEntity resolveServicer(ServiceSessionEntity session, CreateBookingItemDto itemDto) {
        if (session.getServicer() != null) {
            return session.getServicer();
        }
        if (itemDto.preferredServicerId() != null) {
            return userService.findById(itemDto.preferredServicerId());
        }
        return null;
    }

    private void assertNoClientConflict(Long clientId, ServiceSessionEntity session, Long excludedItemId) {
        LocalTime newStart = session.getStartTime();
        LocalTime newEnd = newStart.plusMinutes(session.getDurationMinutes());

        List<BookingItemEntity> sameDayItems = bookingItemRepository
                .findAllByBooking_Client_IdAndServiceSession_SessionDate(clientId, session.getSessionDate());

        boolean overlaps = sameDayItems.stream()
                .filter(item -> item.getStatus() == BookingItemStatus.CONFIRMED)
                .filter(item -> !item.getId().equals(excludedItemId))
                .anyMatch(item -> {
                    LocalTime existingStart = item.getServiceSession().getStartTime();
                    LocalTime existingEnd = existingStart.plusMinutes(item.getServiceSession().getDurationMinutes());
                    return newStart.isBefore(existingEnd) && existingStart.isBefore(newEnd);
                });

        if (overlaps) {
            throw new BusinessException("Ez a foglalásod fedésben van egy másikkal.");
        }
    }

    private void assertCapacityAvailable(ServiceSessionEntity session) {
        long confirmedCount = bookingItemRepository.findAllByServiceSession_Id(session.getId()).stream()
                .filter(item -> item.getStatus() == BookingItemStatus.CONFIRMED)
                .count();

        if (confirmedCount >= session.getCapacity()) {
            throw new BusinessException("Ez a szolgáltatás már le van foglalva.");
        }
    }

    public BookingEntity findByModificationToken(String token) {
        return bookingRepository.findByModificationToken(token)
                .orElseThrow(() -> new NotFoundException("Foglalás nem található."));
    }

    @Transactional
    public void cancelBookingByClient(String modificationToken) {
        BookingEntity booking = findByModificationToken(modificationToken);
        booking.setStatus(BookingStatus.CANCELLED);
        booking.getItems().forEach(item -> item.setStatus(BookingItemStatus.CANCELLED));
        bookingRepository.save(booking);
        booking.getItems().forEach(calendarSyncService::enqueue);
        notificationService.notifyCancelledByClient(booking);
    }

    @Transactional
    public void cancelBookingItemByServicer(Long bookingItemId) {
        BookingItemEntity item = findConfirmedItem(bookingItemId);
        item.setStatus(BookingItemStatus.CANCELLED);

        BookingEntity booking = item.getBooking();
        boolean allCancelled = booking.getItems().stream()
                .allMatch(i -> i.getStatus() == BookingItemStatus.CANCELLED);
        if (allCancelled) {
            booking.setStatus(BookingStatus.CANCELLED);
        }
        bookingItemRepository.save(item);
        calendarSyncService.enqueue(item);
        notificationService.notifyCancelledByServicer(item);
    }

    @Transactional
    public BookingItemEntity modifyBookingItem(String modificationToken, Long bookingItemId, Long newServiceSessionId) {
        BookingEntity booking = findByModificationToken(modificationToken);
        BookingItemEntity item = findConfirmedItem(bookingItemId);
        if (!item.getBooking().getId().equals(booking.getId())) {
            throw new BusinessException("A megadott időpont nem ehhez a foglaláshoz tartozik.");
        }

        ServiceSessionEntity newSession = serviceSessionRepository.findById(newServiceSessionId)
                .orElseThrow(() -> new NotFoundException("Szolgáltatás nem elérhető: " + newServiceSessionId));
        ServiceSessionEntity oldSession = item.getServiceSession();
        if (!newSession.getService().getId().equals(oldSession.getService().getId())) {
            throw new BusinessException("Az új időpont másik szolgáltatásra vonatkozik.");
        }

        assertNoClientConflict(booking.getClient().getId(), newSession, item.getId());
        assertCapacityAvailable(newSession);

        LocalDate previousDate = oldSession.getSessionDate();
        LocalTime previousStart = oldSession.getStartTime();

        item.setServiceSession(newSession);
        if (newSession.getServicer() != null) {
            item.setServicer(newSession.getServicer());
        }

        BookingItemEntity saved = bookingItemRepository.save(item);
        calendarSyncService.enqueue(saved);
        notificationService.notifyModified(saved, previousDate, previousStart);
        return saved;
    }

    private BookingItemEntity findConfirmedItem(Long bookingItemId) {
        BookingItemEntity item = bookingItemRepository.findById(bookingItemId)
                .orElseThrow(() -> new NotFoundException("Foglalás nem található: " + bookingItemId));
        if (item.getStatus() != BookingItemStatus.CONFIRMED) {
            throw new BusinessException("Ez a foglalás már le lett mondva.");
        }
        return item;
    }
}
