package hu.syntaxterror.backend.user.controller;

import hu.syntaxterror.backend.booking.service.BookingService;
import hu.syntaxterror.backend.common.config.EndpointPath;
import hu.syntaxterror.backend.user.model.dto.AuthenticatedUserDto;
import hu.syntaxterror.backend.user.model.dto.UserDto;
import hu.syntaxterror.backend.user.service.UserService;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.annotation.Secured;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import java.security.Principal;
import java.util.List;

@RestController
@AllArgsConstructor
public class UserController {
    private final UserService userService;
    private final BookingService bookingService;

    @GetMapping(EndpointPath.User.USERS__ME)
    public ResponseEntity<AuthenticatedUserDto> getUserInfo(Principal principal) {
        AuthenticatedUserDto authenticatedUserDto = null;
        if (principal != null) {
            authenticatedUserDto = userService.mapPrincipalToUserDetails(principal);
        } else {

        }
        return new ResponseEntity<>(authenticatedUserDto, HttpStatus.OK);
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
}
