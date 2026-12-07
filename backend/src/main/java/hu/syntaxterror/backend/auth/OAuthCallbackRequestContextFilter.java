package hu.syntaxterror.backend.auth;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;

public class OAuthCallbackRequestContextFilter extends OncePerRequestFilter {
    @Override protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getServletPath().startsWith("/api/login/oauth2/code/");
    }

    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
            FilterChain chain) throws ServletException, IOException {
        var previous = RequestContextHolder.getRequestAttributes();
        var callback = new ServletRequestAttributes(request, response);
        try {
            RequestContextHolder.setRequestAttributes(callback);
            chain.doFilter(request, response);
        } finally {
            RequestContextHolder.setRequestAttributes(previous);
            callback.requestCompleted();
        }
    }
}
