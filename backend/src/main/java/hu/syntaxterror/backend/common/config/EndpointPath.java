package hu.syntaxterror.backend.common.config;

import lombok.experimental.UtilityClass;

@UtilityClass
public class EndpointPath {
    private static final String BASE_PATH = "/api";


    public static class User {
        public static final String USERS__ME = BASE_PATH + "/users/me";
    }

    public static class Admin {
        public static final String USER_TYPES = BASE_PATH + "/admin/userTypes";
        public static final String USERS = BASE_PATH + "/admin/userList";
        public static final String CREATE_USER = BASE_PATH + "/admin/createUser";
    }

    public static class Catalog {
        public static final String SERVICES = BASE_PATH + "/public/services";
        public static final String SESSION = BASE_PATH + "/services/sessions";
        public static final String SERVICER_OPTIONS = BASE_PATH + "/services/servicers";
        public static final String SERVICES_LIST = BASE_PATH + "/services/list";
        public static final String SERVICE_OPTIONS = BASE_PATH + "/service-options";
    }

    public static class Test {
        public static final String ADMIN = BASE_PATH + "/adminButton";
        public static final String PUBLIC = BASE_PATH + "/public";
        public static final String GUEST = BASE_PATH + "/public/guest";
        public static final String ME = BASE_PATH + "/public/me";
    }
}
