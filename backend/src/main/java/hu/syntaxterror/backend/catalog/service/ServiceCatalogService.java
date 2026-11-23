package hu.syntaxterror.backend.catalog.service;

import hu.syntaxterror.backend.catalog.model.domain.ServiceEntity;
import hu.syntaxterror.backend.catalog.model.domain.ServiceScheduleEntity;
import hu.syntaxterror.backend.catalog.model.domain.ServiceSessionEntity;
import hu.syntaxterror.backend.catalog.model.dto.CreateExtraordinarySessionDto;
import hu.syntaxterror.backend.catalog.model.dto.CreateServiceDto;
import hu.syntaxterror.backend.catalog.model.dto.CreateServiceScheduleDto;
import hu.syntaxterror.backend.catalog.repository.ServiceRepository;
import hu.syntaxterror.backend.catalog.repository.ServiceScheduleRepository;
import hu.syntaxterror.backend.catalog.repository.ServiceSessionRepository;
import hu.syntaxterror.backend.common.exception.NotFoundException;
import hu.syntaxterror.backend.user.model.domain.UserEntity;
import hu.syntaxterror.backend.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ServiceCatalogService {

    private final ServiceRepository serviceRepository;
    private final ServiceScheduleRepository serviceScheduleRepository;
    private final ServiceSessionRepository serviceSessionRepository;
    private final UserService userService;

    public List<ServiceEntity> listServices() {
        return serviceRepository.findAll();
    }

    public ServiceEntity getService(Long id) {
        return serviceRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Szolgáltatás nem található: " + id));
    }

    public ServiceEntity createService(CreateServiceDto dto) {
        ServiceEntity service = ServiceEntity.builder()
                .name(dto.name())
                .description(dto.description())
                .price(dto.price())
                .minParticipants(dto.minParticipants())
                .maxParticipants(dto.maxParticipants())
                .build();
        return serviceRepository.save(service);
    }

    public ServiceScheduleEntity createSchedule(CreateServiceScheduleDto dto) {
        ServiceEntity service = getService(dto.serviceId());
        ServiceScheduleEntity schedule = ServiceScheduleEntity.builder()
                .service(service)
                .dayOfWeek(dto.dayOfWeek())
                .startTime(dto.startTime())
                .durationMinutes(dto.durationMinutes())
                .build();
        return serviceScheduleRepository.save(schedule);
    }


    public ServiceSessionEntity createExtraordinarySession(CreateExtraordinarySessionDto dto) {
        ServiceEntity service = getService(dto.serviceId());
        UserEntity servicer = dto.servicerId() != null ? userService.findById(dto.servicerId()) : null;

        ServiceSessionEntity session = ServiceSessionEntity.builder()
                .service(service)
                .servicer(servicer)
                .sessionDate(dto.sessionDate())
                .startTime(dto.startTime())
                .durationMinutes(dto.durationMinutes())
                .capacity(dto.capacity() != null ? dto.capacity() : service.getMaxParticipants())
                .extraordinary(true)
                .build();
        return serviceSessionRepository.save(session);
    }

    public ServiceEntity updateService(Long id, CreateServiceDto dto) {
        ServiceEntity service = getService(id);

        service.setName(dto.name());
        service.setDescription(dto.description());
        service.setPrice(dto.price());
        service.setMinParticipants(dto.minParticipants());
        service.setMaxParticipants(dto.maxParticipants());

        return serviceRepository.save(service);
    }

    public void deleteService(Long id){
        ServiceEntity service = getService(id);
        serviceRepository.delete(service);
    }
}
