package hu.syntaxterror.backend.booking.repository;

import hu.syntaxterror.backend.booking.model.domain.BookingEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<BookingEntity, Long> {

    Optional<BookingEntity> findByModificationToken(String modificationToken);

    List<BookingEntity> findAllByClient_Id(Long clientId);
}
