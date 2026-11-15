package com.example.backend.services.imagekit;

import io.imagekit.client.ImageKitClient;
import io.imagekit.models.files.FileGetParams;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class ImageKitService {

    private final ImageKitClient imageKitClient;

    public ImageKitService(ImageKitClient imageKitClient) {
        this.imageKitClient = imageKitClient;
    }

    public Map<String, Object> generateAuthentication() {
        return imageKitClient.helper().getAuthenticationParameters(null, null);
    }

    public void verifyFileExists(String fileId) {
        if (fileId == null || fileId.isBlank()) {
            throw new IllegalArgumentException("ImageKit file ID is required.");
        }
        imageKitClient.files().get(FileGetParams.builder().fileId(fileId).build());
    }

}