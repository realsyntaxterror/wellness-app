package hu.syntaxterror.backend.auth;

import hu.syntaxterror.backend.user.model.domain.UserEntity;
import hu.syntaxterror.backend.user.model.domain.UserType;
import hu.syntaxterror.backend.user.model.dto.AuthenticatedUserDto;
import hu.syntaxterror.backend.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    public AuthService(UserRepository users, PasswordEncoder encoder) { this.users = users; this.encoder = encoder; }

    public record Registration(String firstName, String lastName, String email, String password, String phoneNumber) {
        @Override public String toString() { return "Registration[redacted]"; }
    }
    public record Login(String email, String password) {
        @Override public String toString() { return "Login[redacted]"; }
    }

    public static String normalizeEmail(String email) {
        if (email == null) throw invalid();
        String normalized = email.strip().toLowerCase(Locale.ROOT);
        if (normalized.length()>254 || !normalized.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+")) throw invalid();
        return normalized;
    }

    public static void validatePassword(String password) {
        if (password == null || password.length()<12 || password.getBytes(StandardCharsets.UTF_8).length>72)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must have at least 12 characters and at most 72 UTF-8 bytes");
    }

    private static ResponseStatusException invalid() { return new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid registration data"); }
    private static String name(String value) {
        if (value == null || value.isBlank() || value.strip().length()>255) throw invalid();
        return value.strip();
    }

    @Transactional
    public AuthenticatedUserDto register(Registration request) {
        String email = normalizeEmail(request.email());
        validatePassword(request.password());
        if (users.findByEmailIgnoreCase(email).isPresent())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Registration could not be completed for this email");
        if (request.phoneNumber()!=null && request.phoneNumber().length()>255) throw invalid();
        var user = UserEntity.builder().email(email).firstName(name(request.firstName())).lastName(name(request.lastName()))
                .phoneNumber(request.phoneNumber()).password(encoder.encode(request.password())).userType(UserType.CLIENT).build();
        return dto(users.saveAndFlush(user));
    }

    @Transactional
    public UserEntity googleUser(String subject, String email, boolean verified, String firstName, String lastName, Long linkingUserId) {
        if (!verified || subject == null || subject.isBlank() || subject.length()>255) throw invalid();
        var linked = users.findByGoogleSubject(subject);
        if (linked.isPresent()) {
            if (linkingUserId != null && !linked.get().getId().equals(linkingUserId))
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Google account is already linked");
            return linked.get();
        }
        String normalized = normalizeEmail(email);
        var existing = users.findByEmailIgnoreCase(normalized);
        if (existing.isPresent()) {
            var user = existing.get();
            if (linkingUserId == null || !user.getId().equals(linkingUserId) || user.getGoogleSubject()!=null)
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Sign in with your password before linking Google");
            user.setGoogleSubject(subject);
            return users.saveAndFlush(user);
        }
        if (linkingUserId != null) throw new ResponseStatusException(HttpStatus.CONFLICT, "Google email must match your account");
        return users.saveAndFlush(UserEntity.builder().googleSubject(subject).email(normalized)
                .firstName(firstName == null || firstName.isBlank() ? "Google" : name(firstName))
                .lastName(lastName == null || lastName.isBlank() ? "User" : name(lastName)).userType(UserType.CLIENT).build());
    }

    public static AuthenticatedUserDto dto(UserEntity user) {
        return new AuthenticatedUserDto(user.getId(), user.getUserType().name(), user.getFirstName(), user.getLastName(), user.getEmail());
    }
}
