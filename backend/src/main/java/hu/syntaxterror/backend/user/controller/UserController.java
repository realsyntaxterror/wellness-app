package hu.syntaxterror.backend.user.controller;

import hu.syntaxterror.backend.booking.service.BookingService;
import hu.syntaxterror.backend.common.config.EndpointPath;
import hu.syntaxterror.backend.user.model.dto.AuthenticatedUserDto;
import hu.syntaxterror.backend.user.service.UserService;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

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
}
