package hu.syntaxterror.backend.servicer.service;

import hu.syntaxterror.backend.catalog.model.domain.ServiceEntity;
import hu.syntaxterror.backend.catalog.model.dto.ServiceDto;
import hu.syntaxterror.backend.catalog.service.ServiceCatalogService;
import hu.syntaxterror.backend.common.exception.BusinessException;
import hu.syntaxterror.backend.servicer.model.domain.ServicerAvailabilityEntity;
import hu.syntaxterror.backend.servicer.model.domain.ServicerDayOffEntity;
import hu.syntaxterror.backend.servicer.model.domain.ServicerServiceEntity;
import hu.syntaxterror.backend.servicer.model.dto.AssignServicerServiceDto;
import hu.syntaxterror.backend.servicer.model.dto.CreateServicerAvailabilityDto;
import hu.syntaxterror.backend.servicer.model.dto.CreateServicerDayOffDto;
import hu.syntaxterror.backend.servicer.model.dto.ServicerOptionDto;
import hu.syntaxterror.backend.servicer.repository.ServicerAvailabilityRepository;
import hu.syntaxterror.backend.servicer.repository.ServicerDayOffRepository;
import hu.syntaxterror.backend.servicer.repository.ServicerServiceRepository;
import hu.syntaxterror.backend.user.model.domain.UserEntity;
import hu.syntaxterror.backend.user.repository.UserRepository;
import hu.syntaxterror.backend.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ServicerService {

    private final ServicerServiceRepository servicerServiceRepository;
    private final ServicerDayOffRepository servicerDayOffRepository;
    private final ServicerAvailabilityRepository servicerAvailabilityRepository;
    private final UserService userService;
    private final ServiceCatalogService serviceCatalogService;

    public ServicerServiceEntity assignServiceToServicer(AssignServicerServiceDto dto) {
        if (servicerServiceRepository.existsByServicer_IdAndService_Id(dto.servicerId(), dto.serviceId())) {
            throw new BusinessException("A szolgáltató ezt a szolgáltatást már nyújtja");
        }
        UserEntity servicer = userService.findById(dto.servicerId());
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

    public List<ServicerOptionDto> getAllServicers() {
        return userService.getAllServicers();
    }

    public List<ServicerServiceEntity> listServicesOfServicer(Long servicerId) {
        return servicerServiceRepository.findAllByServicer_Id(servicerId);
    }

    public List<ServicerServiceEntity> listServicersOfService(Long serviceId) {
        return servicerServiceRepository.findAllByService_Id(serviceId);
    }

    public ServicerDayOffEntity addDayOff(CreateServicerDayOffDto dto) {
        UserEntity servicer = userService.findById(dto.servicerId());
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

    public ServicerAvailabilityEntity addAvailabilityWindow(CreateServicerAvailabilityDto dto) {
        UserEntity servicer = userService.findById(dto.servicerId());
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
