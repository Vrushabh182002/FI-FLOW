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

    public record VerifiedProductImage(
            java.util.Optional<String> fileId,
            java.util.Optional<String> url,
            java.util.Optional<String> name,
            java.util.Optional<String> filePath
    ) {}

    public VerifiedProductImage verifyProductImage(
            String fileId,
            String expectedUrl,
            String expectedName
    ) {

        if (fileId == null || fileId.isBlank()
                || expectedUrl == null || expectedUrl.isBlank()
                || expectedName == null || expectedName.isBlank()) {

            throw new IllegalArgumentException(
                    "ImageKit file ID, URL and name are required."
            );
        }

        var file = imageKitClient.files().get(
                FileGetParams.builder()
                        .fileId(fileId.trim())
                        .build()
        );

        String actualFileId = file.fileId()
                .orElseThrow(() -> new IllegalArgumentException(
                        "ImageKit file ID is unavailable."
                ));

        String actualUrl = file.url()
                .orElseThrow(() -> new IllegalArgumentException(
                        "ImageKit file URL is unavailable."
                ));

        String actualName = file.name()
                .orElseThrow(() -> new IllegalArgumentException(
                        "ImageKit file name is unavailable."
                ));

        // 2. Compare String to String
        if (!fileId.trim().equals(actualFileId)) {
            throw new IllegalArgumentException("Invalid ImageKit file ID.");
        }

        String cleanExpectedUrl = expectedUrl.trim().split("\\?")[0];
        String cleanActualUrl = actualUrl.trim().split("\\?")[0];

        if (!cleanExpectedUrl.equals(cleanActualUrl)) {
            throw new IllegalArgumentException("Image URL does not match ImageKit.");
        }

        if (!expectedName.trim().equals(actualName)) {
            throw new IllegalArgumentException("Image name does not match ImageKit.");
        }

        // if (!expectedUrl.trim().equals(actualUrl)) {
        //     throw new IllegalArgumentException("Image URL does not match ImageKit.");
        // }

        // if (!expectedName.trim().equals(actualName)) {
        //     throw new IllegalArgumentException("Image name does not match ImageKit.");
        // }

        String fileType = file.fileType()
                .map(Object::toString)
                .orElseThrow(() -> new IllegalArgumentException(
                        "ImageKit file type is unavailable."
                ));

        if (!"image".equalsIgnoreCase(fileType)) {
            throw new IllegalArgumentException("Uploaded file is not an image.");
        }

        return new VerifiedProductImage(
                file.fileId(),
                file.url(),
                file.name(),
                file.filePath()
        );
    }
}