package hu.syntaxterror.backend.booking.repository;

import hu.syntaxterror.backend.booking.model.domain.BookingItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface BookingItemRepository extends JpaRepository<BookingItemEntity, Long> {

    List<BookingItemEntity> findAllByServiceSession_Id(Long serviceSessionId);

    List<BookingItemEntity> findAllByBooking_Client_IdAndServiceSession_SessionDate(Long clientId, LocalDate sessionDate);

    List<BookingItemEntity> findAllByServicer_IdAndServiceSession_SessionDate(Long servicerId, LocalDate sessionDate);
}
