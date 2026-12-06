package com.example.backend.DTOs.products;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductCreateRequest {

    @Valid
    @NotNull
    private BasicInfo basicInfo;

    @Valid
    @NotNull
    private Specifications specifications;

    @Valid
    @NotNull
    private Packaging packaging;

    @Valid
    @NotNull
    private Media media;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BasicInfo {

        @NotBlank
        private String name;

        @NotBlank
        private String code;

        private String description;

        @NotNull
        private Integer category;

        @NotNull
        private Integer series;

        @NotNull
        private Integer status;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Specifications {

        @NotNull
        private Integer lengthMm;

        @NotNull
        private Integer widthMm;

        @NotNull
        private BigDecimal thicknessMm;

        @NotNull
        private Integer surfaceFinish;

        @NotNull
        private Integer numberOfFaces;

        private String recommendedApplications;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Packaging {

        @NotNull
        private Integer unitsPerBox;

        @NotNull
        private BigDecimal coveragePerBoxSqFt;

        @NotNull
        private BigDecimal weightPerBoxKg;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Media {

        @NotBlank
        private String primaryImageUrl;

        @Valid
        @NotEmpty
        private List<GalleryImage> galleryImages;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GalleryImage {

        @NotBlank
        private String fileId;

        @NotBlank
        private String url;

        @NotBlank
        private String name;
    }
}
