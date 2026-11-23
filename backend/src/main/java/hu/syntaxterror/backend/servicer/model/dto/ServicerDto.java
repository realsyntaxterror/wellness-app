package hu.syntaxterror.backend.servicer.model.dto;

import java.util.List;

public record ServicerDto(
        Long id,
        String firstName,
        String lastName,
        String email,
        String phoneNumber,
        List<Long> serviceIds
) {
}
