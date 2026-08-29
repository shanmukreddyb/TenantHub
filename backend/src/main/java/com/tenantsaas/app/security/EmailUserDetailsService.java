package com.tenantsaas.app.security;

import com.tenantsaas.app.model.User;
import com.tenantsaas.app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

/**
 * Loads a user by EMAIL for the AuthenticationManager (used during login).
 * Login flow supplies an email; the JWT filter uses UserDetailsServiceImpl (by userId).
 * Spring Boot picks up ONE UserDetailsService bean for the AuthenticationManager —
 * we configure this one explicitly in SecurityConfig.
 */
@Service("emailUserDetailsService")
@RequiredArgsConstructor
public class EmailUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));
        return new UserPrincipal(user);
    }
}
