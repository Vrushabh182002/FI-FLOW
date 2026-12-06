package com.example.backend.DTOs.products;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductResponse {

    private Integer id;
    private String name;
    private String code;
    private Integer activeFlag;

    private BasicInfo basicInfo;
    private Specifications specifications;
    private Packaging packaging;
    private Media media;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BasicInfo {
        private String name;
        private String code;
        private String description;
        private Integer category;
        private Integer series;
        private Integer status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Specifications {
        private Integer lengthMm;
        private Integer widthMm;
        private BigDecimal thicknessMm;
        private Integer surfaceFinish;
        private Integer numberOfFaces;
        private String recommendedApplications;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Packaging {
        private Integer unitsPerBox;
        private BigDecimal coveragePerBoxSqFt;
        private BigDecimal weightPerBoxKg;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Media {
        private String primaryImageUrl;
        private List<GalleryImage> galleryImages;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GalleryImage {
        private String fileId;
        private String url;
        private String name;
        private Boolean isPrimary;
        private Integer displayOrder;
    }
}