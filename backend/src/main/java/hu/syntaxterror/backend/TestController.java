package hu.syntaxterror.backend;

import hu.syntaxterror.backend.common.config.EndpointPath;
import hu.syntaxterror.backend.user.model.dto.AuthenticatedUserDto;
import hu.syntaxterror.backend.user.service.UserService;
import lombok.AllArgsConstructor;
import org.apache.coyote.Response;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.annotation.Secured;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.Map;

@RestController
@AllArgsConstructor
public class TestController {

    private final UserService userService;

    //TODO átrakni egy UserControllerbe
    @GetMapping(EndpointPath.Test.USERS__ME)
    public ResponseEntity<AuthenticatedUserDto> getUserInfo(Principal principal) {
        AuthenticatedUserDto authenticatedUserDto = null;
        if (principal != null) {
           authenticatedUserDto = userService.mapPrincipalToUserDetails(principal);
        } else {
            //TODO ide valami hibakezelés mehet ha valamiért nem kaptunk principalt
        }
        return new ResponseEntity<>(authenticatedUserDto, HttpStatus.OK);
    }

    @Secured("ADMIN")
    @GetMapping(EndpointPath.Test.ADMIN)
    public ResponseEntity<Map<String, String>> getAdminInfo() {
        return new ResponseEntity<>(Map.of("message", "Ezt a végpontot csak adminok érhetik el"), HttpStatus.OK);
    }

    @GetMapping(EndpointPath.Test.PUBLIC)
    public ResponseEntity<Map<String, String>> getPublicInfo() {
        return new ResponseEntity<>(Map.of("message", "Ezt a végpontot mindenki elérheti"), HttpStatus.OK);
    }


}
