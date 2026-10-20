package hu.syntaxterror.backend.user.service;

import hu.syntaxterror.backend.common.exception.NotFoundException;
import hu.syntaxterror.backend.user.model.domain.UserEntity;
import hu.syntaxterror.backend.user.model.domain.UserType;
import hu.syntaxterror.backend.user.model.dto.CreateUserDto;
import hu.syntaxterror.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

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
}
