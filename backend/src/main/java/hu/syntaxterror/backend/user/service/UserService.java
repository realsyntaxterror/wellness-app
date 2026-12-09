package hu.syntaxterror.backend.user.service;

import hu.syntaxterror.backend.common.exception.NotFoundException;
import hu.syntaxterror.backend.servicer.model.dto.AssignServicerServiceDto;
import hu.syntaxterror.backend.servicer.model.dto.ServicerOptionDto;
import hu.syntaxterror.backend.servicer.service.ServicerService;
import hu.syntaxterror.backend.user.model.domain.UserEntity;
import hu.syntaxterror.backend.user.model.domain.UserType;
import hu.syntaxterror.backend.user.model.dto.AuthenticatedUserDto;
import hu.syntaxterror.backend.user.model.dto.CreateUserDto;
import hu.syntaxterror.backend.user.model.dto.UserDto;
import hu.syntaxterror.backend.user.model.dto.user_register.AvailabilityDto;
import hu.syntaxterror.backend.user.model.dto.user_register.DayOffDto;
import hu.syntaxterror.backend.user.model.dto.user_register.UserRegisterDto;
import hu.syntaxterror.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.stereotype.Service;

import java.security.Principal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ServicerService servicerService;

    public void createUser(UserRegisterDto dto) {
        UserEntity user = UserEntity.builder()
                .userType(dto.userType())
                .firstName(dto.firstName())
                .lastName(dto.lastName())
                .email(dto.email())
                .phoneNumber(dto.phoneNumber())
                .password(passwordEncoder.encode(dto.password()))
                .build();
        UserEntity createdUser = userRepository.saveAndFlush(user);
        if (dto.userType().equals(UserType.SERVICER)) {
            servicerService.handleServicerCreationData(createdUser, dto);
        }
    }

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
        return userRepository.findByEmail(dto.email())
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
                .email(dto.email())
                .phoneNumber(dto.phoneNumber())
                .build();
        return userRepository.save(user);
    }

    public AuthenticatedUserDto mapPrincipalToUserDetails(Principal principal) {
        AuthenticatedUserDto authenticatedUserDto = null;
        if (principal instanceof OAuth2AuthenticationToken oAuth2AuthenticationToken) {
            //itt majd lesz valami
        } else if (principal instanceof UsernamePasswordAuthenticationToken usernamePasswordAuthenticationToken) {
            authenticatedUserDto = new AuthenticatedUserDto(usernamePasswordAuthenticationToken);
        }
        return authenticatedUserDto;
    }

    public List<String> getUserTypes() {
        return userRepository.getAllUserTypes();
    }

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream().map(UserDto::new).toList();
    }

    public List<ServicerOptionDto> getAllServicers() {
        return userRepository.findAllByUserType(UserType.SERVICER).stream().map(ServicerOptionDto::new).toList();
    }

    public List<ServicerOptionDto> getCurrentUserAsServicerOption(Long id) {
        return List.of(new ServicerOptionDto(userRepository.findById(id).get()));
    }
}
