package com.example.backend.DTOs.products;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
public class ProductCreateRequest {

    private BasicInfo basicInfo;
    private Specifications specifications;
    private Packaging packaging;
    private Media media;

    @Getter
    @Setter
    public static class BasicInfo {
        private String name;
        private String code;
        private String description;
        private Integer category;
        private Integer series;
        private Integer status;
    }

    @Getter
    @Setter
    public static class Specifications {
        private Integer lengthMm;
        private Integer widthMm;
        private Integer thicknessMm;
        private Integer surfaceFinish;
        private Integer numberOfFaces;
        private String recommendedApplications;
    }

    @Getter
    @Setter
    public static class Packaging {
        private Integer unitsPerBox;
        private BigDecimal coveragePerBoxSqFt;
        private BigDecimal weightPerBoxKg;
    }

    @Getter
    @Setter
    public static class Media {
        private String primaryImageUrl;
        private List<GalleryImage> galleryImages;
    }

    @Getter
    @Setter
    public static class GalleryImage {
        private String fileId;
        private String url;
        private String name;
    }
}
