package hu.syntaxterror.backend.user.model.dto;

import hu.syntaxterror.backend.common.config.httpbasic.CustomUserDetails;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;

import java.util.List;
import java.util.Objects;

public record AuthenticatedUserDto(
        Long id,
        String role,
        String firstName,
        String lastName,
        String email
) {

    public AuthenticatedUserDto(UsernamePasswordAuthenticationToken token) {
        CustomUserDetails user = (CustomUserDetails) token.getPrincipal();

        String role = user.getAuthorities()
                .stream()
                .map(GrantedAuthority::getAuthority)
                .filter(Objects::nonNull)
                .findFirst()
                .orElse("");

        this(user.getUserId(), role, user.getFirstName(), user.getLastName(), user.getUsername());
    }
}
