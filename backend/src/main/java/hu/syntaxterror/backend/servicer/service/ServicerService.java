package hu.syntaxterror.backend.servicer.service;

import hu.syntaxterror.backend.catalog.model.domain.ServiceEntity;
import hu.syntaxterror.backend.catalog.model.dto.ServiceDto;
import hu.syntaxterror.backend.catalog.service.ServiceCatalogService;
import hu.syntaxterror.backend.common.exception.BusinessException;
import hu.syntaxterror.backend.servicer.model.domain.ServicerAvailabilityEntity;
import hu.syntaxterror.backend.servicer.model.domain.ServicerDayOffEntity;
import hu.syntaxterror.backend.servicer.model.domain.ServicerServiceEntity;
import hu.syntaxterror.backend.servicer.model.dto.*;
import hu.syntaxterror.backend.servicer.repository.ServicerAvailabilityRepository;
import hu.syntaxterror.backend.servicer.repository.ServicerDayOffRepository;
import hu.syntaxterror.backend.servicer.repository.ServicerServiceRepository;
import hu.syntaxterror.backend.user.model.domain.UserEntity;
import hu.syntaxterror.backend.user.model.domain.UserType;
import hu.syntaxterror.backend.user.model.dto.user_register.AvailabilityDto;
import hu.syntaxterror.backend.user.model.dto.user_register.DayOffDto;
import hu.syntaxterror.backend.user.model.dto.user_register.UserRegisterDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ServicerService {

    private final ServicerServiceRepository servicerServiceRepository;
    private final ServicerDayOffRepository servicerDayOffRepository;
    private final ServicerAvailabilityRepository servicerAvailabilityRepository;
    private final ServiceCatalogService serviceCatalogService;


    public void handleServicerCreationData(UserEntity servicer, UserRegisterDto dto) {
        for (Long serviceId : dto.serviceIds()) {
            AssignServicerServiceDto assignServicerServiceDto = new AssignServicerServiceDto(servicer.getId(), serviceId);
            assignServiceToServicer(servicer, assignServicerServiceDto);
        }
        for (DayOffDto dayOff : dto.dayOffs()) {
            addDayOff(servicer, dayOff);
        }
        for (AvailabilityDto availability : dto.availabilityWindows()) {
            addAvailabilityWindow(servicer, availability);
        }
    }

    public ServicerServiceEntity assignServiceToServicer(UserEntity servicer, AssignServicerServiceDto dto) {
        if (servicerServiceRepository.existsByServicer_IdAndService_Id(dto.servicerId(), dto.serviceId())) {
            throw new BusinessException("A szolgáltató ezt a szolgáltatást már nyújtja");
        }
        ServiceEntity service = serviceCatalogService.getService(dto.serviceId());

        ServicerServiceEntity link = ServicerServiceEntity.builder()
                .servicer(servicer)
                .service(service)
                .build();
        return servicerServiceRepository.save(link);
    }

    public List<ServiceDto> getAllServicesWithServicers() {
        return servicerServiceRepository.findAll().stream().map(ServiceDto::new).toList();
    }

    public List<ServicerServiceEntity> listServicesOfServicer(Long servicerId) {
        return servicerServiceRepository.findAllByServicer_Id(servicerId);
    }

    public List<ServicerServiceEntity> listServicersOfService(Long serviceId) {
        return servicerServiceRepository.findAllByService_Id(serviceId);
    }

    public ServicerDayOffEntity addDayOff(UserEntity servicer, DayOffDto dto) {
        ServicerDayOffEntity dayOff = ServicerDayOffEntity.builder()
                .servicer(servicer)
                .dayOffDate(dto.dayOffDate())
                .reason(dto.reason())
                .build();
        return servicerDayOffRepository.save(dayOff);
    }

    public boolean isDayOff(Long servicerId, LocalDate date) {
        return servicerDayOffRepository.existsByServicer_IdAndDayOffDate(servicerId, date);
    }

    public ServicerAvailabilityEntity addAvailabilityWindow(UserEntity servicer, AvailabilityDto dto) {
        ServicerAvailabilityEntity availability = ServicerAvailabilityEntity.builder()
                .servicer(servicer)
                .dayOfWeek(dto.dayOfWeek())
                .startTime(dto.startTime())
                .endTime(dto.endTime())
                .build();
        return servicerAvailabilityRepository.save(availability);
    }

    public boolean isServicerAvailable(Long servicerId, LocalDate date, LocalTime startTime, LocalTime endTime) {
        if (isDayOff(servicerId, date)) {
            return false;
        }
        DayOfWeek dayOfWeek = date.getDayOfWeek();
        return servicerAvailabilityRepository.findAllByServicer_IdAndDayOfWeek(servicerId, dayOfWeek).stream()
                .anyMatch(window -> !startTime.isBefore(window.getStartTime()) && !endTime.isAfter(window.getEndTime()));
    }
}
