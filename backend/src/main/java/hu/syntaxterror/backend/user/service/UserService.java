package hu.syntaxterror.backend.user.service;

import hu.syntaxterror.backend.common.exception.NotFoundException;
import hu.syntaxterror.backend.user.model.domain.UserEntity;
import hu.syntaxterror.backend.user.model.domain.UserType;
import hu.syntaxterror.backend.user.model.dto.AuthenticatedUserDto;
import hu.syntaxterror.backend.user.model.dto.CreateUserDto;
import hu.syntaxterror.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.stereotype.Service;

import java.security.Principal;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public UserEntity registerClient(CreateUserDto dto) {
        return registerWithType(dto, UserType.CLIENT);
    }

    public UserEntity registerServicer(CreateUserDto dto) {
        return registerWithType(dto, UserType.SERVICER);
    }

    public UserEntity registerAdmin(CreateUserDto dto) {
        return registerWithType(dto, UserType.ADMIN);
    }


    public UserEntity getOrCreateGuestClient(CreateUserDto dto) {
        return userRepository.findByEmailIgnoreCase(hu.syntaxterror.backend.auth.AuthService.normalizeEmail(dto.email()))
                .orElseGet(() -> registerClient(dto));
    }

    public UserEntity findById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Felhasználó nem található: " + id));
    }

    private UserEntity registerWithType(CreateUserDto dto, UserType userType) {
        UserEntity user = UserEntity.builder()
                .userType(userType)
                .firstName(dto.firstName())
                .lastName(dto.lastName())
                .email(hu.syntaxterror.backend.auth.AuthService.normalizeEmail(dto.email()))
                .phoneNumber(dto.phoneNumber())
                .build();
        return userRepository.save(user);
    }

    public AuthenticatedUserDto mapPrincipalToUserDetails(Principal principal) {
        AuthenticatedUserDto authenticatedUserDto = null;
        if (principal instanceof OAuth2AuthenticationToken oAuth2AuthenticationToken) {
            String subject = oAuth2AuthenticationToken.getPrincipal().getAttribute("sub");
            if (!"google".equals(oAuth2AuthenticationToken.getAuthorizedClientRegistrationId()) || subject == null)
                throw new org.springframework.security.authentication.BadCredentialsException("Unknown identity");
            var user = userRepository.findByGoogleSubject(subject)
                    .orElseThrow(() -> new org.springframework.security.authentication.BadCredentialsException("Unknown identity"));
            authenticatedUserDto = hu.syntaxterror.backend.auth.AuthService.dto(user);
        } else if (principal instanceof UsernamePasswordAuthenticationToken usernamePasswordAuthenticationToken) {
            authenticatedUserDto = new AuthenticatedUserDto(usernamePasswordAuthenticationToken);
        }
        return authenticatedUserDto;
    }
}
