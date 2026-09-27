package com.example.backend.controllers.auth;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/test")
public class TestController {

    @GetMapping
    public ResponseEntity<?> sayHello() {
        return ResponseEntity.ok(Map.of("message", "Hello from a secured endpoint! Your HttpOnly cookie works."));
    }
}