package hu.syntaxterror.backend;

import hu.syntaxterror.backend.user.service.UserService;
import lombok.AllArgsConstructor;
import org.apache.coyote.Response;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
@AllArgsConstructor
public class TestController {

    private final UserService userService;

    @GetMapping("/api/users/me")
    public ResponseEntity<String> getUserInfo(Principal principal) {
        if (principal != null) {

        } else {

        }
        return new ResponseEntity<>("Hello World", HttpStatus.OK);
    }


}
