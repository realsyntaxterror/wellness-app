package hu.syntaxterror.backend.common.config.exception;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ApiError {

    private String errorCode;
    private String error;
    private String details;

    public ApiError(String errorCode, String error, String details) {
        this.errorCode = errorCode;
        this.error = error;
        this.details = details;
    }
}
