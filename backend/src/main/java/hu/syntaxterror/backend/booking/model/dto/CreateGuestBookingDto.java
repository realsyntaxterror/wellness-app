package hu.syntaxterror.backend.booking.model.dto;

import hu.syntaxterror.backend.user.model.dto.CreateUserDto;

import java.util.List;

public record CreateGuestBookingDto(
        String email,
        String firstName,
        String lastName,
        String phoneNumber,
        String note,
        List<CreateBookingItemDto> items
) {
}
