package hu.syntaxterror.backend.servicer.repository;

import hu.syntaxterror.backend.servicer.model.domain.ServicerDayOffEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface ServicerDayOffRepository extends JpaRepository<ServicerDayOffEntity, Long> {

    List<ServicerDayOffEntity> findAllByServicer_IdAndDayOffDateBetween(Long servicerId, LocalDate from, LocalDate to);

    boolean existsByServicer_IdAndDayOffDate(Long servicerId, LocalDate dayOffDate);
}
