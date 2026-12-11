package hu.syntaxterror.backend.catalog.service;
import hu.syntaxterror.backend.catalog.model.domain.ServiceEntity;
import hu.syntaxterror.backend.catalog.model.domain.ServiceScheduleEntity;
import hu.syntaxterror.backend.catalog.model.domain.ServiceSessionEntity;
import hu.syntaxterror.backend.catalog.model.dto.*;
import hu.syntaxterror.backend.catalog.model.dto.CreateServiceDto;
import hu.syntaxterror.backend.catalog.model.dto.session_register.CreateServiceWithSessionDto;
import hu.syntaxterror.backend.catalog.model.dto.session_register.ScheduleDto;
import hu.syntaxterror.backend.catalog.repository.ServiceRepository;
import hu.syntaxterror.backend.catalog.repository.ServiceScheduleRepository;
import hu.syntaxterror.backend.catalog.repository.ServiceSessionRepository;
import hu.syntaxterror.backend.common.config.exception.BusinessException;
import hu.syntaxterror.backend.common.config.exception.NotFoundException;
import hu.syntaxterror.backend.user.model.domain.UserEntity;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ServiceCatalogService {

    private final ServiceRepository serviceRepository;
    private final ServiceScheduleRepository serviceScheduleRepository;
    private final ServiceSessionRepository serviceSessionRepository;

    public List<ServiceDisplayDto> listServices() {
        return serviceRepository.findAll().stream().map(ServiceDisplayDto::new).toList();
    }

    public List<ServiceListItemDto> listServicesAsListItems() {
        return serviceRepository.findAll().stream().map(ServiceListItemDto::new).toList();
    }

    public ServiceEntity getService(Long id) {
        return serviceRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Szolgáltatás nem található: " + id));
    }

    public ServiceEntity createService(CreateServiceDto dto) {

        validateServiceDto(dto);

        String serviceName = dto.name().trim();

        if (serviceRepository.existsByNameIgnoreCase(serviceName)) {
            throw new BusinessException(
                    "Már létezik ilyen nevű szolgáltatás!"
            );
        }

        ServiceEntity service = ServiceEntity.builder()
                .name(serviceName)
                .description(dto.description())
                .price(dto.price())
                .minParticipants(dto.minParticipants())
                .maxParticipants(dto.maxParticipants())
                .build();

        return serviceRepository.save(service);
    }

    public ServiceEntity createServiceWithSession(CreateServiceWithSessionDto dto) {

        //validateServiceDto(dto);

        String serviceName = dto.name().trim();

        if (serviceRepository.existsByNameIgnoreCase(serviceName)) {
            throw new BusinessException(
                    "Már létezik ilyen nevű szolgáltatás!"
            );
        }

        ServiceEntity service = ServiceEntity.builder()
                .name(serviceName)
                .description(dto.description())
                .price(dto.price())
                .minParticipants(dto.minParticipants())
                .maxParticipants(dto.maxParticipants())
                .build();
        serviceRepository.save(service);
        createSchedule(service, dto.schedule());

        return service;
    }

    public ServiceScheduleEntity createSchedule(ServiceEntity service, ScheduleDto dto) {
        ServiceScheduleEntity schedule = ServiceScheduleEntity.builder()
                .service(service)
                .dayOfWeek(dto.dayOfWeek())
                .startTime(dto.startTime())
                .durationMinutes(dto.durationMinutes())
                .build();
        return serviceScheduleRepository.save(schedule);
    }

    public ServiceScheduleEntity addSchedule(CreateServiceScheduleDto dto) {
        ServiceEntity service = getService(dto.serviceId());

        ServiceScheduleEntity schedule = ServiceScheduleEntity.builder()
                .service(service)
                .dayOfWeek(dto.dayOfWeek())
                .startTime(dto.startTime())
                .durationMinutes(dto.durationMinutes())
                .build();
        return serviceScheduleRepository.save(schedule);
    }


    public ServiceSessionEntity createExtraordinarySession(UserEntity servicer, CreateExtraordinarySessionDto dto) {
        ServiceEntity service = getService(dto.serviceId());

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

    public ServiceEntity updateService(
            Long id,
            CreateServiceDto dto
    ) {

        validateServiceDto(dto);

        String serviceName = dto.name().trim();

        if (serviceRepository.existsByNameIgnoreCaseAndIdNot(
                serviceName,
                id
        )) {
            throw new BusinessException(
                    "Már létezik ilyen nevű szolgáltatás!"
            );
        }

        ServiceEntity service = getService(id);

        service.setName(serviceName);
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

    private void validateServiceDto(CreateServiceDto dto) {

        if (dto.minParticipants() > dto.maxParticipants()) {
            throw new BusinessException(
                    "A minimális résztvevői szám nem lehet nagyobb a maximálisnál!"
            );
        }
    }

    public List<ServiceOptionDto> getAllServiceOptions() {
        return serviceRepository.findAll().stream().map(ServiceOptionDto::new).toList();
    }
}
