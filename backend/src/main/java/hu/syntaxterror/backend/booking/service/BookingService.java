package hu.syntaxterror.backend.booking.service;

import hu.syntaxterror.backend.booking.model.domain.BookingEntity;
import hu.syntaxterror.backend.booking.model.domain.BookingItemEntity;
import hu.syntaxterror.backend.booking.model.domain.BookingItemStatus;
import hu.syntaxterror.backend.booking.model.domain.BookingStatus;
import hu.syntaxterror.backend.booking.model.dto.CreateBookingDto;
import hu.syntaxterror.backend.booking.model.dto.CreateBookingItemDto;
import hu.syntaxterror.backend.booking.repository.BookingItemRepository;
import hu.syntaxterror.backend.booking.repository.BookingRepository;
import hu.syntaxterror.backend.catalog.model.domain.ServiceSessionEntity;
import hu.syntaxterror.backend.catalog.repository.ServiceSessionRepository;
import hu.syntaxterror.backend.common.exception.BusinessException;
import hu.syntaxterror.backend.common.exception.NotFoundException;
import hu.syntaxterror.backend.user.model.domain.UserEntity;
import hu.syntaxterror.backend.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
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
    private final Clock clock;

    @Transactional
    public BookingEntity createBooking(CreateBookingDto dto) {
        if (dto.items() == null || dto.items().isEmpty()) {
            throw new BusinessException("A foglalásban legalább egy szolgáltatásnak szerepelnie kell");
        }

        UserEntity client = userService.getOrCreateGuestClient(dto.client());

        BookingEntity booking = BookingEntity.builder()
                .client(client)
                .note(dto.note())
                .modificationToken(UUID.randomUUID().toString())
                .status(BookingStatus.CONFIRMED)
                .createdAt(LocalDateTime.now(clock))
                .build();

        for (CreateBookingItemDto itemDto : dto.items()) {
            booking.getItems().add(buildBookingItem(booking, client, itemDto));
        }

        return bookingRepository.save(booking);
    }

    private BookingItemEntity buildBookingItem(BookingEntity booking, UserEntity client, CreateBookingItemDto itemDto) {
        ServiceSessionEntity session = serviceSessionRepository.findById(itemDto.serviceSessionId())
                .orElseThrow(() -> new NotFoundException("Szolgáltatás nem elérhető: " + itemDto.serviceSessionId()));

        assertNoClientConflict(client.getId(), session);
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

    private void assertNoClientConflict(Long clientId, ServiceSessionEntity session) {
        LocalTime newStart = session.getStartTime();
        LocalTime newEnd = newStart.plusMinutes(session.getDurationMinutes());

        List<BookingItemEntity> sameDayItems = bookingItemRepository
                .findAllByBooking_Client_IdAndServiceSession_SessionDate(clientId, session.getSessionDate());

        boolean overlaps = sameDayItems.stream()
                .filter(item -> item.getStatus() == BookingItemStatus.CONFIRMED)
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
    public void cancelBooking(String modificationToken) {
        BookingEntity booking = findByModificationToken(modificationToken);
        booking.setStatus(BookingStatus.CANCELLED);
        booking.getItems().forEach(item -> item.setStatus(BookingItemStatus.CANCELLED));
        bookingRepository.save(booking);
    }
}
