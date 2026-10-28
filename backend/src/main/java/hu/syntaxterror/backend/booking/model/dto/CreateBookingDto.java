package hu.syntaxterror.backend.booking.model.dto;

import hu.syntaxterror.backend.user.model.dto.CreateUserDto;

import java.util.List;

public record CreateBookingDto(
        CreateUserDto client,
        String note,
        List<CreateBookingItemDto> items
) {
}
