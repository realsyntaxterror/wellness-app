package hu.syntaxterror.backend.common.config.exception;

import lombok.Getter;

@Getter
public class UserCreationErrorException extends RuntimeException {
    private final ValidationError validationError;

    public UserCreationErrorException(ValidationError validationError, String message) {
        super(message);
        this.validationError = validationError;
    }
}
