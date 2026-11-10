package com.example.backend.controllers.auth;

import com.example.backend.DTOs.auth.AuthResponse;
import com.example.backend.DTOs.auth.LoginRequest;
import com.example.backend.DTOs.auth.RegisterRequest;
import com.example.backend.DTOs.auth.UserExistResponse;
import com.example.backend.services.auth.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private static final Logger log = LoggerFactory.getLogger(AuthController.class);
    private ResponseCookie createCookie(String name, String value, long maxAge) {
        return ResponseCookie.from(name,value)
                .httpOnly(true)
                .secure(false) // Set to true during deployment with HTTPS
                .path("/")
                .maxAge(maxAge)
                .sameSite("Lax")
                .build();
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest registerRequest, BindingResult result) {

        if(result.hasErrors()) {
            return handleValidationErrors(result);
        }

        try{
            AuthResponse authResponse = authService.register(registerRequest);
            ResponseCookie jwtCookie = createCookie("jwt", authResponse.getToken(), 60 * 60 * 12 ); // 12 Hours token

            return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, jwtCookie.toString())
                    .body(Map.of("message", "User registered successfully!"));

        }

        catch (IllegalArgumentException e){
                return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error",e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest loginRequest, BindingResult result) {
        if(result.hasErrors()) {
            return handleValidationErrors(result);
        }

        try{
            AuthResponse authResponse = authService.login(loginRequest);
            ResponseCookie jwtCookie = createCookie("jwt", authResponse.getToken(), 60 * 60 * 12 ); // 12 Hours token

            return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, jwtCookie.toString())
                    .body(Map.of("message", "User login successfully!"));
        }

        catch (BadCredentialsException e){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Invalid username or password!"));
        }

        catch (IllegalArgumentException e){
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error",e.getMessage()));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        ResponseCookie deleteCookie = createCookie("jwt", "", 0 );
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, deleteCookie.toString())
                .body(Map.of("message", "Logged out successfully"));
    }

//    @GetMapping("/check-user/{username}")
//    public ResponseEntity<UserExistResponse> checkUser(@Valid @PathVariable String username) {
//        return  ResponseEntity.ok(authService.checkuser(username));
//    }

    @GetMapping("/check-user/{username}")
    public ResponseEntity<?> checkUser(@PathVariable String username) {

        long start = System.nanoTime();

        log.info("CHECK USER: Controller started");

        UserExistResponse response = authService.checkuser(username);

        long end = System.nanoTime();

        log.info(
                "CHECK USER: Controller completed in {} ms",
                (end - start) / 1_000_000
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("authenticated", false));
        }

        return ResponseEntity.ok(Map.of("authenticated", true,"username", authentication.getName(),"role", authentication.getAuthorities()));
    }

    private ResponseEntity<?> handleValidationErrors(BindingResult result) {
        Map<String, String> errors = new HashMap<>();
        for (FieldError error : result.getFieldErrors()) {
            errors.put(error.getField(), error.getDefaultMessage());
        }
        return ResponseEntity.badRequest().body(errors);
    }
}