package hu.syntaxterror.backend.catalog.repository;

import hu.syntaxterror.backend.catalog.model.domain.ServiceEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ServiceRepository
        extends JpaRepository<ServiceEntity, Long> {

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(
            String name,
            Long id
    );



}