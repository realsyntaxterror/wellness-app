package hu.syntaxterror.backend.auth;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.oauth2.client.CommonOAuth2Provider;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.registration.InMemoryClientRegistrationRepository;

@Configuration
@ConditionalOnProperty(name="app.auth.google.enabled", havingValue="true")
public class GoogleLoginConfig {
    @Bean
    ClientRegistrationRepository googleRegistration(@Value("${app.auth.google.client-id}") String clientId,
            @Value("${app.auth.google.client-secret}") String clientSecret,
            @Value("${app.auth.google.redirect-uri}") String redirect) {
        if (clientId.isBlank() || clientSecret.isBlank()) throw new IllegalStateException("Google login credentials are required");
        return new InMemoryClientRegistrationRepository(CommonOAuth2Provider.GOOGLE.getBuilder("google")
                .clientId(clientId).clientSecret(clientSecret).scope("openid", "profile", "email").redirectUri(redirect).build());
    }
}
