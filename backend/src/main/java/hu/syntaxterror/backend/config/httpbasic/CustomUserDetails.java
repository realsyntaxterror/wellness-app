package hu.syntaxterror.backend.config.httpbasic;

import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.Setter;
import org.springframework.security.core.GrantedAuthority;

import java.util.List;

@Getter
@Setter
@EqualsAndHashCode(callSuper = false)
public class CustomUserDetails {
    private Long userId;
    private String firstName;
    private String lastName;

    public CustomUserDetails(ApplicationUserEntity applicationUser, List<GrantedAuthority> authorities) {
        super(applicationUser.getEmail(), applicationUser.getPassword(), authorities);
        this.userId = applicationUser.getId();
        this.firstName = applicationUser.getFirstName();
        this.lastName = applicationUser.getLastName();
    }
}
