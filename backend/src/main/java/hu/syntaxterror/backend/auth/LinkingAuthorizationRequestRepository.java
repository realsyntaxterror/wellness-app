package hu.syntaxterror.backend.auth;

import hu.syntaxterror.backend.common.config.httpbasic.CustomUserDetails;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.web.AuthorizationRequestRepository;
import org.springframework.security.oauth2.client.web.HttpSessionOAuth2AuthorizationRequestRepository;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;
import org.springframework.stereotype.Component;

@Component
public class LinkingAuthorizationRequestRepository implements AuthorizationRequestRepository<OAuth2AuthorizationRequest> {
    public static final String LINKING_USER = LinkingAuthorizationRequestRepository.class.getName() + ".user";
    private final HttpSessionOAuth2AuthorizationRequestRepository delegate = new HttpSessionOAuth2AuthorizationRequestRepository();

    @Override public OAuth2AuthorizationRequest loadAuthorizationRequest(HttpServletRequest request) {
        return delegate.loadAuthorizationRequest(request);
    }

    @Override public void saveAuthorizationRequest(OAuth2AuthorizationRequest authorization,
            HttpServletRequest request, HttpServletResponse response) {
        if (authorization != null) {
            var current = SecurityContextHolder.getContext().getAuthentication();
            if (current != null && current.isAuthenticated() && current.getPrincipal() instanceof CustomUserDetails local) {
                authorization = OAuth2AuthorizationRequest.from(authorization)
                        .attributes(attributes -> attributes.put(LINKING_USER, local.getUserId())).build();
            }
        }
        delegate.saveAuthorizationRequest(authorization, request, response);
    }

    @Override public OAuth2AuthorizationRequest removeAuthorizationRequest(HttpServletRequest request, HttpServletResponse response) {
        var authorization = delegate.removeAuthorizationRequest(request, response);
        if (authorization != null) request.setAttribute(LINKING_USER, authorization.getAttribute(LINKING_USER));
        return authorization;
    }
}
