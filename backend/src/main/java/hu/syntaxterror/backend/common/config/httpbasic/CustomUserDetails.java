package hu.syntaxterror.backend.common.config.httpbasic;

import hu.syntaxterror.backend.user.model.domain.UserEntity;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.Setter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.User;

import java.util.List;

@Getter
@Setter
@EqualsAndHashCode(callSuper = false)
public class CustomUserDetails extends User {
    private Long userId;
    private String firstName;
    private String lastName;

    public CustomUserDetails(UserEntity user, List<GrantedAuthority> authorities) {
        super(user.getEmail(), user.getPassword(), authorities);
        this.userId = user.getId();
        this.firstName = user.getFirstName();
        this.lastName = user.getLastName();
    }
}
