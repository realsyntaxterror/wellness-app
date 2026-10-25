package hu.syntaxterror.backend.user.model.dto;

import hu.syntaxterror.backend.common.config.httpbasic.CustomUserDetails;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

public record AuthenticatedUserDto(
        Long id,
        String role,
        String firstName,
        String lastName,
        String email
) {

    public AuthenticatedUserDto(UsernamePasswordAuthenticationToken token) {
        CustomUserDetails user = (CustomUserDetails) token.getPrincipal();
        this(user.getUserId(), user.getAuthorities().toString(), user.getFirstName(), user.getLastName(), user.getUsername());
    }
}
