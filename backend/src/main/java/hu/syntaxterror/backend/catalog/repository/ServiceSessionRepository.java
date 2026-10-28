package hu.syntaxterror.backend.catalog.repository;

import hu.syntaxterror.backend.catalog.model.domain.ServiceSessionEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface ServiceSessionRepository extends JpaRepository<ServiceSessionEntity, Long> {

    List<ServiceSessionEntity> findAllByService_IdAndSessionDateBetween(Long serviceId, LocalDate from, LocalDate to);

    List<ServiceSessionEntity> findAllByServicer_IdAndSessionDateBetween(Long servicerId, LocalDate from, LocalDate to);
}
