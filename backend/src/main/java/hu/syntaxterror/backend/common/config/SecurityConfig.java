package hu.syntaxterror.backend.common.config;

import hu.syntaxterror.backend.common.config.httpbasic.CustomUserDetailsService;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;
import hu.syntaxterror.backend.auth.GoogleOidcUserService;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.authentication.session.CompositeSessionAuthenticationStrategy;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.csrf.CsrfAuthenticationStrategy;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
@EnableMethodSecurity(securedEnabled = true)
public class SecurityConfig {

    @Value("${cors-policies}")
    private String[] corsPolicies;

    private final CustomLogoutSuccessHandler customLogoutSuccessHandler;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, ObjectProvider<ClientRegistrationRepository> registrations,
            GoogleOidcUserService googleUsers, hu.syntaxterror.backend.auth.LinkingAuthorizationRequestRepository linkingRequests,
            @Value("${app.auth.frontend-url:http://localhost:4200}") String frontendUrl) {
        setupBasicAuth(http);
        if (registrations.getIfAvailable()!=null) {
            http.addFilterBefore(new hu.syntaxterror.backend.auth.OAuthCallbackRequestContextFilter(),
                    org.springframework.security.oauth2.client.web.OAuth2LoginAuthenticationFilter.class);
            http.oauth2Login(oauth -> oauth
                    .authorizationEndpoint(endpoint -> endpoint.baseUri("/api/oauth2/authorization").authorizationRequestRepository(linkingRequests))
                    .redirectionEndpoint(endpoint -> endpoint.baseUri("/api/login/oauth2/code/*"))
                    .userInfoEndpoint(info -> info.oidcUserService(googleUsers))
                    .successHandler((request,response,authentication) -> response.sendRedirect(frontendUrl + "/home"))
                    .failureHandler((request,response,error) -> {
                        String code = error instanceof org.springframework.security.oauth2.core.OAuth2AuthenticationException oauthError
                                ? oauthError.getError().getErrorCode() : "oauth_failed";
                        java.util.Set<String> allowed = java.util.Set.of("google_link_required", "google_email_mismatch",
                                "google_already_linked", "google_account_storage_error", "google_account_not_available",
                                "authorization_request_not_found", "invalid_state_parameter", "invalid_token_response",
                                "invalid_id_token", "invalid_user_info_response", "access_denied");
                        if (!allowed.contains(code)) code = "oauth_failed";
                        org.slf4j.LoggerFactory.getLogger(SecurityConfig.class).warn("Google login failed: {}", code);
                        response.sendRedirect(frontendUrl + "/login?error=oauth&reason=" + code);
                    }));
        }

        return http.build();
    }

    private void setupBasicAuth(HttpSecurity http) {
        //@formatter:off
        http
                .csrf(csrf -> csrf.csrfTokenRepository(csrfTokenRepository()))
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.GET, "/api/login").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/auth/session").permitAll()
                        .requestMatchers("/api/auth/csrf", "/api/auth/login", "/api/auth/register",
                                "/api/oauth2/authorization/**", "/api/login/oauth2/code/**").permitAll()
                        .requestMatchers("/api/public/**").permitAll()
                        .anyRequest().authenticated()
                )
                .requestCache(cache -> cache.disable())
                .exceptionHandling(errors -> errors.authenticationEntryPoint((request,response,error) -> response.sendError(401)))
                .httpBasic(httpBasic -> httpBasic
                        .authenticationEntryPoint((request, response, authException) -> {
                                    // Just send a clean 401 status code instead of the header that triggers the popup
                                    response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Unauthorized");}))
                .sessionManagement(
                        session -> session
                                .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
                )
                .securityContext(context -> context
                                .securityContextRepository(securityContextRepository())
                )
                .logout(logout -> logout
                        .logoutUrl("/api/logout")
                        .invalidateHttpSession(true)
                        .deleteCookies("JSESSIONID")
                        .deleteCookies("SESSION")
                        .logoutSuccessHandler(customLogoutSuccessHandler)
                )
                ;
        //@formatter:on
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider(CustomUserDetailsService customUserDetailsService, PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider(customUserDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder);
        return authProvider;
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        //@formatter:off
        CorsConfiguration configuration = new CorsConfiguration();
            configuration.setAllowedOrigins(Arrays.asList(corsPolicies));
            configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
            configuration.setAllowCredentials(true);
            configuration.setExposedHeaders(List.of("Cache-Control", "Content-Language", "Content-Type", "Expires", "Last-Modified", "Pragma", "Location"));
            configuration.setAllowedHeaders(List.of("*"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
            source.registerCorsConfiguration("/**", configuration);
        //@formatter:on
        return source;
    }


    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(10);
    }

    @Bean
    SecurityContextRepository securityContextRepository() { return new HttpSessionSecurityContextRepository(); }

    @Bean
    CsrfTokenRepository csrfTokenRepository() { return new HttpSessionCsrfTokenRepository(); }

    @Bean
    SessionAuthenticationStrategy sessionAuthenticationStrategy(CsrfTokenRepository tokens) {
        return new CompositeSessionAuthenticationStrategy(List.of(new ChangeSessionIdAuthenticationStrategy(), new CsrfAuthenticationStrategy(tokens)));
    }

    @Bean
    AuthenticationManager authenticationManager(DaoAuthenticationProvider provider) { return new ProviderManager(provider); }

}
