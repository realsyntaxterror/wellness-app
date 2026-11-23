package hu.syntaxterror.backend.common.config;

import lombok.experimental.UtilityClass;

@UtilityClass
public class EndpointPath {
    private static final String BASE_PATH = "/api";

    public static class Test {
        public static final String USERS__ME = BASE_PATH + "/users/me";
        public static final String ADMIN = BASE_PATH + "/adminButton";
        public static final String PUBLIC = BASE_PATH + "/public";
        public static final String GUEST = BASE_PATH + "/public/guest";
        public static final String ME = BASE_PATH + "/public/me";
    }
}
