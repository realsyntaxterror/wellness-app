package hu.syntaxterror.backend.report.service;

import hu.syntaxterror.backend.booking.model.domain.BookingItemEntity;
import hu.syntaxterror.backend.booking.repository.BookingItemRepository;
import hu.syntaxterror.backend.booking.repository.BookingRepository;
import hu.syntaxterror.backend.report.model.dto.AdminBookingOverviewDto;
import hu.syntaxterror.backend.report.model.dto.ClientSummaryDto;
import hu.syntaxterror.backend.report.model.dto.ServicerSessionRosterDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final BookingRepository bookingRepository;
    private final BookingItemRepository bookingItemRepository;

    public List<ServicerSessionRosterDto> getServicerRoster(Long servicerId, LocalDate from, LocalDate to) {
        List<BookingItemEntity> items = bookingItemRepository
                .findAllByServicer_IdAndServiceSession_SessionDate(servicerId, from);

        Map<Long, List<BookingItemEntity>> bySession = items.stream()
                .collect(Collectors.groupingBy(item -> item.getServiceSession().getId()));

        return bySession.values().stream()
                .map(sessionItems -> {
                    var session = sessionItems.get(0).getServiceSession();
                    List<ClientSummaryDto> clients = sessionItems.stream()
                            .map(item -> {
                                var client = item.getBooking().getClient();
                                return new ClientSummaryDto(
                                        client.getId(),
                                        client.getFirstName(),
                                        client.getLastName(),
                                        client.getEmail(),
                                        item.getBooking().getNote()
                                );
                            })
                            .toList();

                    return new ServicerSessionRosterDto(
                            session.getId(),
                            session.getService().getName(),
                            session.getSessionDate(),
                            session.getStartTime(),
                            clients
                    );
                })
                .toList();
    }

    public List<AdminBookingOverviewDto> getAdminOverview() {
        return bookingRepository.findAll().stream()
                .flatMap(booking -> booking.getItems().stream()
                        .map(item -> new AdminBookingOverviewDto(
                                booking.getId(),
                                booking.getClient().getFirstName() + " " + booking.getClient().getLastName(),
                                item.getServiceSession().getService().getName(),
                                item.getServicer() != null
                                        ? item.getServicer().getFirstName() + " " + item.getServicer().getLastName()
                                        : null,
                                item.getServiceSession().getSessionDate(),
                                item.getServiceSession().getStartTime(),
                                item.getStatus().name()
                        )))
                .toList();
    }
}
