package hu.syntaxterror.backend.common.config.httpbasic;

import hu.syntaxterror.backend.user.model.domain.UserEntity;
import hu.syntaxterror.backend.user.repository.UserRepository;
import lombok.AllArgsConstructor;
import org.jspecify.annotations.NullMarked;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@AllArgsConstructor
@Service
@Transactional
public class CustomUserDetailsService implements UserDetailsService {

    private UserRepository userRepository;

    @Override
    @NullMarked
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        UserEntity applicationUser = userRepository.findByEmailIgnoreCase(email.strip())
                .orElseThrow(() -> new UsernameNotFoundException("No user found with email: " + email));
        if (applicationUser.getPassword()==null || applicationUser.getPassword().isBlank())
            throw new UsernameNotFoundException("Password login is unavailable");
        String userRole = applicationUser.getUserType().toString();
        List<GrantedAuthority> authorities = AuthorityUtils.createAuthorityList(userRole);
        return new CustomUserDetails(applicationUser, authorities);
    }
}
