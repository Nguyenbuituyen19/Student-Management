package student.managestudent21.security;


import student.managestudent21.service.CustomUserDetailsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;


@Configuration
@EnableMethodSecurity
@EnableWebSecurity
public class SecurityConfig {

    @Autowired
    private CustomUserDetailsService customUserDetailsService;
    @Autowired
    private JWTAuthFilter jwtAuthFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity httpSecurity) throws Exception{
        httpSecurity.csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                .authorizeHttpRequests(request -> request
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/api/auth/**", "/images/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/students/export", "/api/students/stats").hasAnyRole("INFO_ADMIN", "SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/students/*/grades").hasAnyRole("INFO_ADMIN", "GRADE_ADMIN", "SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/students/**").hasAnyRole("INFO_ADMIN", "GRADE_ADMIN", "SUPER_ADMIN", "USER")
                        .requestMatchers(HttpMethod.POST, "/api/students/*/grades").hasAnyRole("GRADE_ADMIN", "SUPER_ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/students/**").hasAnyRole("INFO_ADMIN", "SUPER_ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/students/**").hasAnyRole("INFO_ADMIN", "SUPER_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/students/**").hasAnyRole("INFO_ADMIN", "SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/subjects/**").hasAnyRole("GRADE_ADMIN", "SUPER_ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/subjects/**").hasAnyRole("GRADE_ADMIN", "SUPER_ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/subjects/**").hasAnyRole("GRADE_ADMIN", "SUPER_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/subjects/**").hasRole("SUPER_ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/grades/**").hasAnyRole("GRADE_ADMIN", "SUPER_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/grades/**").hasAnyRole("GRADE_ADMIN", "SUPER_ADMIN")
                        .requestMatchers("/api/profile/**").hasRole("USER")
                        .requestMatchers("/api/accounts/getLoggedInAccountNotPassword", "/api/accounts/updatePasswordLoggedInAccount/**", "/api/accounts/me/password").authenticated()
                        .requestMatchers("/api/accounts/**").hasRole("SUPER_ADMIN")
                        .anyRequest().authenticated())
                .sessionManagement(manager -> manager.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(this.jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return httpSecurity.build();
    }

    @Bean
    public AuthenticationProvider authenticationProvider(){
        DaoAuthenticationProvider daoAuthenticationProvider = new DaoAuthenticationProvider();
        daoAuthenticationProvider.setUserDetailsService(this.customUserDetailsService);
        daoAuthenticationProvider.setPasswordEncoder(passwordEncoder());
        return daoAuthenticationProvider;
    }

    @Bean
    public PasswordEncoder passwordEncoder(){
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration) throws Exception{
        return authenticationConfiguration.getAuthenticationManager();
    }

}
