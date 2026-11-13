package com.example.backend.controllers.imagekit;

import com.example.backend.DTOs.imagekit.ImageKitAuthResponse;
import com.example.backend.config.imagekit.ImageKitConfig;
import com.example.backend.services.imagekit.ImageKitService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/imagekit")
public class ImageKitController {

    private final ImageKitService imageKitService;
    private final ImageKitConfig imageKitConfig;

    public ImageKitController(ImageKitService imageKitService, ImageKitConfig imageKitConfig) {
        this.imageKitService = imageKitService;
        this.imageKitConfig = imageKitConfig;
    }

    @GetMapping("/auth")
    public ResponseEntity<ImageKitAuthResponse> getAuth() {

        Map<String, Object> auth = imageKitService.generateAuthentication();

        ImageKitAuthResponse response = new ImageKitAuthResponse(
                        (String) auth.get("token"),
                        auth.get("expire"),
                        (String) auth.get("signature"),
                        imageKitConfig.getPublicKey());

        return ResponseEntity.ok(response);
    }
}
