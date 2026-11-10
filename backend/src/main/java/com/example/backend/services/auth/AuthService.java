package com.example.backend.services.auth;

import com.example.backend.DTOs.auth.AuthResponse;
import com.example.backend.DTOs.auth.LoginRequest;
import com.example.backend.DTOs.auth.RegisterRequest;
import com.example.backend.DTOs.auth.UserExistResponse;
import com.example.backend.models.auth.User;
import com.example.backend.repository.auth.AuthRepository;
import com.example.backend.repository.users.UsersRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.security.core.Authentication;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthRepository repository;
    private final UsersRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private static final Logger log =
            LoggerFactory.getLogger(AuthService.class);
    public AuthResponse register(RegisterRequest registerRequest) {

        if(repository.findByUsername(registerRequest.getUsername()).isPresent()){
            throw new IllegalArgumentException("Username is already in use");
        }

        if(repository.findByEmail(registerRequest.getEmail()).isPresent()){
            throw new IllegalArgumentException("Email is already in use");
        }

        var user = User.builder()
                .name(registerRequest.getName())
                .username(registerRequest.getUsername())
                .email(registerRequest.getEmail())
                .password(passwordEncoder.encode(registerRequest.getPassword()))
                .role(registerRequest.getRole())
                .activeFlag(1)
                .build();

        repository.save(user);
        var jwtToken = jwtService.generateToken(user);
        return AuthResponse.builder().token(jwtToken).build();
    }

    // public AuthResponse login(LoginRequest loginRequest) {

    //     authenticationManager.authenticate(
    //             new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword())
    //     );

    //     var user = repository.findByUsername(loginRequest.getUsername())
    //             .orElseThrow(() -> new UsernameNotFoundException("Username not found"));

    //     var jwtToken = jwtService.generateToken(user);
    //     return AuthResponse.builder().token(jwtToken).build();
    // }

    public AuthResponse login(LoginRequest loginRequest) {

        Authentication authentication =
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                loginRequest.getUsername(),
                                loginRequest.getPassword()
                        )
                );

        User user = (User) authentication.getPrincipal();

        String jwtToken = jwtService.generateToken(user);

        return AuthResponse.builder()
                .token(jwtToken)
                .build();
    }

//    public UserExistResponse checkuser(String username){
//        return new UserExistResponse(repository.existsByUsername(username));
//    }

    public UserExistResponse checkuser(String username) {

        long startTime = System.nanoTime();

        boolean exists = userRepository.existsByUsername(username);

        long endTime = System.nanoTime();

        long durationMs = (endTime - startTime) / 1_000_000;

        log.info("Username existence database query took: {} ms", durationMs);

        return new UserExistResponse(exists);
    }
}