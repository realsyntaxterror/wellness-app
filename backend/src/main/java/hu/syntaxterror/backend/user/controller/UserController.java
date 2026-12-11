package hu.syntaxterror.backend.user.controller;

import hu.syntaxterror.backend.booking.service.BookingService;
import hu.syntaxterror.backend.catalog.model.dto.ServiceListItemDto;
import hu.syntaxterror.backend.common.config.EndpointPath;
import hu.syntaxterror.backend.common.config.httpbasic.CustomUserDetails;
import hu.syntaxterror.backend.servicer.model.dto.ServicerOptionDto;
import hu.syntaxterror.backend.servicer.service.ServicerService;
import hu.syntaxterror.backend.user.model.dto.AuthenticatedUserDto;
import hu.syntaxterror.backend.user.model.dto.UserDto;
import hu.syntaxterror.backend.user.model.dto.user_register.UserRegisterDto;
import hu.syntaxterror.backend.user.service.UserService;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.annotation.Secured;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import java.security.Principal;
import java.util.List;

@RestController
@AllArgsConstructor
public class UserController {
    private final UserService userService;
    private final BookingService bookingService;
    private final ServicerService servicerService;

    @GetMapping(EndpointPath.User.USERS__ME)
    public ResponseEntity<AuthenticatedUserDto> getUserInfo(Principal principal) {
        AuthenticatedUserDto authenticatedUserDto = null;
        if (principal != null) {
            authenticatedUserDto = userService.mapPrincipalToUserDetails(principal);
        } else {

        }
        return new ResponseEntity<>(authenticatedUserDto, HttpStatus.OK);
    }

    //TODO
    @PostMapping(EndpointPath.Admin.CREATE_USER)
    @Secured("ADMIN")
    public ResponseEntity<Void> createUser(@RequestBody UserRegisterDto dto) {
        userService.createUser(dto);
        return new ResponseEntity<>(HttpStatus.CREATED);
    }

    @GetMapping(EndpointPath.Admin.USER_TYPES)
    @Secured("ADMIN")
    public ResponseEntity<List<String>> getUserTypes() {
        return new ResponseEntity<>(userService.getUserTypes(), HttpStatus.OK);
    }

    @GetMapping(EndpointPath.Admin.USERS)
    @Secured("ADMIN")
    public ResponseEntity<List<UserDto>> getUsers() {
        return new ResponseEntity<>(userService.getAllUsers(), HttpStatus.OK);
    }

    @GetMapping(EndpointPath.Catalog.SERVICER_OPTIONS)
    @Secured({"ADMIN", "SERVICER"})
    public ResponseEntity<List<ServicerOptionDto>> getServicerOptions(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return new ResponseEntity<>(userService.getAllServicers(), HttpStatus.OK);
//        if (userDetails.getAuthorities().contains("ADMIN")) {
//            return new ResponseEntity<>(userService.getAllServicers(), HttpStatus.OK);
//        } else {
//            return new ResponseEntity<>(userService.getCurrentUserAsServicerOption(userDetails.getUserId()), HttpStatus.OK);
//        }
    }

    @GetMapping(EndpointPath.Catalog.SERVICES_LIST)
    @Secured({"ADMIN", "SERVICER"})
    public ResponseEntity<List<ServiceListItemDto>> getServiceList(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return new ResponseEntity<>(servicerService.getAllServicesAsListItem(), HttpStatus.OK);
//        if (userDetails.getAuthorities().contains("ADMIN")) {
//            return new ResponseEntity<>(servicerService.getAllServicesWithServicers(), HttpStatus.OK);
//        } else {
//            //TODO servicer csak a saját service-eit láthassa
//            return new ResponseEntity<>(servicerService.getAllServicesWithServicers(), HttpStatus.OK);
//        }
    }
}
