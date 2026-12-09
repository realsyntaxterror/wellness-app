package hu.syntaxterror.backend.user.model.dto.user_register;
import hu.syntaxterror.backend.user.model.domain.UserType;

import java.util.List;

public record UserRegisterDto(
        String firstName,
        String lastName,
        String email,
        String phoneNumber,
        String password,
        UserType userType,
        List<Long> serviceIds,
        List<DayOffDto> dayOffs,
        List<AvailabilityDto> availabilityWindows
) {
}
