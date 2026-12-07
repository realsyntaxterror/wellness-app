package hu.syntaxterror.backend.auth;

import hu.syntaxterror.backend.common.config.httpbasic.CustomUserDetails;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class GoogleOidcUserService extends OidcUserService {
    private final AuthService auth;
    public GoogleOidcUserService(AuthService auth) { this.auth = auth; }
    @Override
    public OidcUser loadUser(OidcUserRequest request) throws OAuth2AuthenticationException {
        var google = super.loadUser(request);
        try {
            Long linkingId = null;
            var attributes = org.springframework.web.context.request.RequestContextHolder.getRequestAttributes();
            if (attributes instanceof org.springframework.web.context.request.ServletRequestAttributes servlet) {
                Object saved = servlet.getRequest().getAttribute(LinkingAuthorizationRequestRepository.LINKING_USER);
                if (saved instanceof Long id) linkingId = id;
            }
            var current = SecurityContextHolder.getContext().getAuthentication();
            if (current != null && current.isAuthenticated() && current.getPrincipal() instanceof CustomUserDetails local)
                linkingId = local.getUserId();
            var user = auth.googleUser(google.getSubject(), google.getEmail(), Boolean.TRUE.equals(google.getEmailVerified()),
                    google.getGivenName(), google.getFamilyName(), linkingId);
            return new DefaultOidcUser(List.of(new SimpleGrantedAuthority(user.getUserType().name())),
                    google.getIdToken(), google.getUserInfo(), "sub");
        } catch (RuntimeException e) {
            String code = "google_account_not_available";
            if (e instanceof org.springframework.web.server.ResponseStatusException status) {
                String reason = status.getReason();
                if ("Sign in with your password before linking Google".equals(reason)) code = "google_link_required";
                else if ("Google email must match your account".equals(reason)) code = "google_email_mismatch";
                else if ("Google account is already linked".equals(reason)) code = "google_already_linked";
            } else if (e instanceof org.springframework.dao.DataAccessException) code = "google_account_storage_error";
            throw new OAuth2AuthenticationException(new org.springframework.security.oauth2.core.OAuth2Error(code), e);
        }
    }
}
