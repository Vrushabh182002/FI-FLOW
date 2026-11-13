package com.example.backend.DTOs.imagekit;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ImageKitAuthResponse {
    String token;
    Object expire;
    String signature;
    String publicKey;
}