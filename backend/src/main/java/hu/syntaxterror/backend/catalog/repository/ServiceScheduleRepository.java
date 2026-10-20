package hu.syntaxterror.backend.catalog.repository;

import hu.syntaxterror.backend.catalog.model.domain.ServiceScheduleEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceScheduleRepository extends JpaRepository<ServiceScheduleEntity, Long> {

    List<ServiceScheduleEntity> findAllByService_Id(Long serviceId);
}
