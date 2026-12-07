package hu.syntaxterror.backend.auth;

import hu.syntaxterror.backend.user.model.dto.AuthenticatedUserDto;
import hu.syntaxterror.backend.user.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.web.bind.annotation.*;
import org.springframework.dao.DataIntegrityViolationException;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;
    private final AuthenticationManager manager;
    private final SecurityContextRepository contexts;
    private final SessionAuthenticationStrategy sessions;
    private final UserService users;
    public AuthController(AuthService auth, AuthenticationManager manager, SecurityContextRepository contexts,
            SessionAuthenticationStrategy sessions, UserService users) {
        this.auth=auth; this.manager=manager; this.contexts=contexts; this.sessions=sessions; this.users=users;
    }

    @GetMapping("/csrf")
    public ResponseEntity<Map<String,String>> csrf(CsrfToken token) {
        return ResponseEntity.ok().cacheControl(org.springframework.http.CacheControl.noStore())
                .body(Map.of("headerName", token.getHeaderName(), "token", token.getToken()));
    }

    @GetMapping("/session")
    public ResponseEntity<AuthenticatedUserDto> session(java.security.Principal principal) {
        if (principal == null) return ResponseEntity.noContent()
                .cacheControl(org.springframework.http.CacheControl.noStore()).build();
        var user = users.mapPrincipalToUserDetails(principal);
        return ResponseEntity.ok().cacheControl(org.springframework.http.CacheControl.noStore()).body(user);
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthenticatedUserDto register(@RequestBody AuthService.Registration registration) { return auth.register(registration); }

    @PostMapping("/login")
    public AuthenticatedUserDto login(@RequestBody AuthService.Login login, HttpServletRequest request, HttpServletResponse response) {
        if (login.password()==null || login.password().isBlank() || login.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length>72)
            throw new org.springframework.security.authentication.BadCredentialsException("Invalid credentials");
        var result = manager.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(AuthService.normalizeEmail(login.email()), login.password()));
        sessions.onAuthentication(result, request, response);
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(result);
        SecurityContextHolder.setContext(context);
        contexts.saveContext(context, request, response);
        return users.mapPrincipalToUserDetails(result);
    }

    @ExceptionHandler(org.springframework.security.core.AuthenticationException.class)
    @ResponseStatus(HttpStatus.UNAUTHORIZED)
    public Map<String,String> unauthorized() { return Map.of("message", "Invalid email or password"); }

    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public Map<String,String> conflict() { return Map.of("message", "Registration could not be completed"); }
}
