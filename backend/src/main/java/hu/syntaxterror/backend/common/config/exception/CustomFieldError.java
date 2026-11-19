package hu.syntaxterror.backend.common.config.exception;

import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class CustomFieldError {
    private String field;
    private String message;

    CustomFieldError(String field, String message) {
        this.field = field;
        this.message = message;
    }

}
