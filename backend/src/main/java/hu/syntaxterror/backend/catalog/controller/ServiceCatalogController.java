package hu.syntaxterror.backend.catalog.controller;

import hu.syntaxterror.backend.catalog.model.domain.ServiceEntity;
import hu.syntaxterror.backend.catalog.model.domain.ServiceScheduleEntity;
import hu.syntaxterror.backend.catalog.model.dto.CreateServiceDto;
import hu.syntaxterror.backend.catalog.model.dto.CreateServiceScheduleDto;
import hu.syntaxterror.backend.catalog.model.dto.ServiceDisplayDto;
import hu.syntaxterror.backend.catalog.model.dto.ServiceOptionDto;
import hu.syntaxterror.backend.catalog.model.dto.session_register.CreateServiceWithSessionDto;
import hu.syntaxterror.backend.catalog.service.ServiceCatalogService;
import hu.syntaxterror.backend.common.config.EndpointPath;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.annotation.Secured;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
//@RequestMapping("/api/services")
@RequiredArgsConstructor
public class ServiceCatalogController {

    private final ServiceCatalogService serviceCatalogService;

    @GetMapping(EndpointPath.Catalog.SERVICES)
    public List<ServiceDisplayDto> listServices(){
        return serviceCatalogService.listServices();
    }

    @GetMapping(EndpointPath.Catalog.SERVICES + "/{id}")
    public  ServiceEntity getService(@PathVariable Long id){
        return serviceCatalogService.getService(id);
    }

    @PostMapping(EndpointPath.Catalog.SERVICES)
    @Secured("ADMIN")
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceEntity createServiceWithSession(
            @Valid @RequestBody CreateServiceWithSessionDto createServiceWithSessionDto){
        return serviceCatalogService.createServiceWithSession(createServiceWithSessionDto);
    }

    @PutMapping(EndpointPath.Catalog.SERVICES + "/{id}")
    @Secured("ADMIN")
    public ServiceEntity updateService(
            @PathVariable Long id,
            @Valid @RequestBody CreateServiceDto createServiceDto){
        return serviceCatalogService.updateService(id, createServiceDto);
    }

    @DeleteMapping(EndpointPath.Catalog.SERVICES + "/{id}")
    @Secured("ADMIN")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteService(@PathVariable Long id) {
        serviceCatalogService.deleteService(id);
    }

    @PostMapping(EndpointPath.Catalog.SESSION)
    @Secured("ADMIN")
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceScheduleEntity addSession(@Valid @RequestBody CreateServiceScheduleDto dto) {
        return serviceCatalogService.addSchedule(dto);
    }

    @GetMapping(EndpointPath.Catalog.SERVICE_OPTIONS)
    @Secured("ADMIN")
    public List<ServiceOptionDto> getServiceOptions() {
        return serviceCatalogService.getAllServiceOptions();
    }

}
