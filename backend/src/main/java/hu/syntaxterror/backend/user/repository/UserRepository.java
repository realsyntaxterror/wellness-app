package hu.syntaxterror.backend.user.repository;

import hu.syntaxterror.backend.user.model.domain.UserEntity;
import hu.syntaxterror.backend.user.model.domain.UserType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<UserEntity, Long> {

    Optional<UserEntity> findByEmail(String email);

    List<UserEntity> findAllByUserType(UserType userType);

    @Query("SELECT DISTINCT u.userType FROM  UserEntity u")
    List<String> getAllUserTypes();
}
