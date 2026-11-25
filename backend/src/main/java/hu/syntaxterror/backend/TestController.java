package hu.syntaxterror.backend;

import hu.syntaxterror.backend.booking.model.dto.BookingDto;
import hu.syntaxterror.backend.booking.model.dto.CreateGuestBookingDto;
import hu.syntaxterror.backend.booking.service.BookingService;
import hu.syntaxterror.backend.user.model.dto.AuthenticatedUserDto;
import hu.syntaxterror.backend.user.service.UserService;
import jakarta.servlet.http.HttpSession;
import lombok.AllArgsConstructor;
import org.apache.coyote.Response;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.annotation.Secured;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.Map;

@RestController
@AllArgsConstructor
public class TestController {

    private final UserService userService;
    private final BookingService bookingService;

    //TODO átrakni egy UserControllerbe
    @GetMapping("/api/users/me")
    public ResponseEntity<AuthenticatedUserDto> getUserInfo(Principal principal) {
        AuthenticatedUserDto authenticatedUserDto = null;
        if (principal != null) {
           authenticatedUserDto = userService.mapPrincipalToUserDetails(principal);
        } else {
            //Ide elvileg csak vendég felhasználók esetén lépünk
        }
        return new ResponseEntity<>(authenticatedUserDto, HttpStatus.OK);
    }

    //Teszt végpontok
    @Secured("ADMIN")
    @GetMapping("api/adminButton")
    public ResponseEntity<Map<String, String>> getAdminInfo() {
        return new ResponseEntity<>(Map.of("message", "Ezt a végpontot csak adminok érhetik el"), HttpStatus.OK);
    }

    @GetMapping("api/public")
    public ResponseEntity<Map<String, String>> getPublicInfo() {
        return new ResponseEntity<>(Map.of("message", "Ezt a végpontot mindenki elérheti"), HttpStatus.OK);
    }

    //spring_session_attributes-ba mentés, ez a session lezárultával törlődik
    @PostMapping("api/public/guest")
    public ResponseEntity<Void> guestTest(HttpSession session, @RequestBody String data) {
        session.setAttribute("message", data);
        return new ResponseEntity<>(HttpStatus.OK);
    }

    //spring_session_attribute visszaolvasása
    @GetMapping("api/public/guest")
    public ResponseEntity<Map<String, String>> guestTest(HttpSession session) {
        String data = session.getAttribute("message").toString();
        return new ResponseEntity<>(Map.of("message", data), HttpStatus.OK);
    }

    //Így lehet megnézni, hogy a látogató vendég vagy bejelentkezett felhasználó
    @GetMapping("api/public/me")
    public ResponseEntity<Map<String, String>> whoAmI(Principal principal) {
        if (principal == null) {
            return new ResponseEntity<>(Map.of("message", "guest"), HttpStatus.OK);
        } else {
            return new ResponseEntity<>(Map.of("message", principal.getName()), HttpStatus.OK);
        }
    }

    @PostMapping("api/public/booking")
    public ResponseEntity<Void> guestBooking(HttpSession session, @RequestBody CreateGuestBookingDto booking) {
        bookingService.createBooking(booking);
        return new ResponseEntity<>(HttpStatus.CREATED);
    }




}
