package hu.syntaxterror.backend.common.config.exception;

import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
public class ValidationError {

    private List<CustomFieldError> fieldErrors = new ArrayList<>();

    public void addFieldError(String field, String message) {
        CustomFieldError error = new CustomFieldError(field, message);
        fieldErrors.add(error);
    }
}
