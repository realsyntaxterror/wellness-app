package hu.syntaxterror.backend.servicer.repository;

import hu.syntaxterror.backend.servicer.model.domain.ServicerServiceEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServicerServiceRepository extends JpaRepository<ServicerServiceEntity, Long> {

    List<ServicerServiceEntity> findAllByServicer_Id(Long servicerId);

    List<ServicerServiceEntity> findAllByService_Id(Long serviceId);

    boolean existsByServicer_IdAndService_Id(Long servicerId, Long serviceId);
}
