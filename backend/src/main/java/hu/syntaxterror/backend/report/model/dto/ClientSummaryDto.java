package hu.syntaxterror.backend.report.model.dto;

public record ClientSummaryDto(
        Long clientId,
        String firstName,
        String lastName,
        String email,
        String note
) {
}
