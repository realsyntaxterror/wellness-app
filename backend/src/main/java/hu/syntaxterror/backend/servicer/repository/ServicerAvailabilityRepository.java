package hu.syntaxterror.backend.servicer.repository;

import hu.syntaxterror.backend.servicer.model.domain.ServicerAvailabilityEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.DayOfWeek;
import java.util.List;

public interface ServicerAvailabilityRepository extends JpaRepository<ServicerAvailabilityEntity, Long> {

    List<ServicerAvailabilityEntity> findAllByServicer_Id(Long servicerId);

    List<ServicerAvailabilityEntity> findAllByServicer_IdAndDayOfWeek(Long servicerId, DayOfWeek dayOfWeek);
}
