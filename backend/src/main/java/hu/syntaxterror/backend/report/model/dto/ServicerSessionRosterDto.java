package hu.syntaxterror.backend.report.model.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record ServicerSessionRosterDto(
        Long serviceSessionId,
        String serviceName,
        LocalDate sessionDate,
        LocalTime startTime,
        List<ClientSummaryDto> clients
) {
}
