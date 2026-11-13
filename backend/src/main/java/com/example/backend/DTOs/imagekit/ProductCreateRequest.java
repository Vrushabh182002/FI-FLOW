package com.example.backend.DTOs.imagekit;

import lombok.*;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ProductCreateRequest {

    private String productCode;
    private String productName;
    private String description;
    private Integer quantity;
    private List<ProductImageRequest> images;

    public static class ProductImageRequest {

        private String fileId;
        private String url;
        private String filePath;
        private Boolean primary;

    }
}
