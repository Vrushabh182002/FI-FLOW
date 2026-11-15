package com.example.backend.models.products;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "products", uniqueConstraints = {@UniqueConstraint(name = "uk_products_code",columnNames = "code")})
@Getter
@Setter
@NoArgsConstructor
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // Basic information

    @Column(nullable = false, length = 200)
    private String name;

    @Column(nullable = false, length = 50)
    private String code;

    @Column(columnDefinition = "TEXT")
    private String description;

    // Product classification

    @Column(name = "category_id", nullable = false)
    private Integer category;

    @Column(name = "series_id", nullable = false)
    private Integer series;

    @Column(name = "status_id", nullable = false)
    private Integer status;

    // Specifications

    @Column(name = "length_mm", nullable = false)
    private Integer lengthMm;

    @Column(name = "width_mm", nullable = false)
    private Integer widthMm;

    @Column(name = "thickness_mm", nullable = false)
    private Integer thicknessMm;

    @Column(name = "surface_finish", nullable = false)
    private Integer surfaceFinish;

    @Column(name = "number_of_faces", nullable = false)
    private Integer numberOfFaces;

    @Column(name = "recommended_applications", columnDefinition = "TEXT")
    private String recommendedApplications;

    // Packaging

    @Column(name = "units_per_box", nullable = false)
    private Integer unitsPerBox;

    @Column(
            name = "coverage_per_box_sq_ft",
            nullable = false,
            precision = 12,
            scale = 3
    )
    private BigDecimal coveragePerBoxSqFt;

    @Column(
            name = "weight_per_box_kg",
            nullable = false,
            precision = 12,
            scale = 3
    )
    private BigDecimal weightPerBoxKg;

    // Product images

    @OneToMany(
            mappedBy = "product",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @OrderBy("displayOrder ASC")
    private List<ProductImage> images = new ArrayList<>();

    // Relationship Helper Methods (keeps bidirectional state in sync)
    public void addImage(ProductImage image) {
        images.add(image);
        image.setProduct(this);
    }

    public void removeImage(ProductImage image) {
        images.remove(image);
        image.setProduct(null);
    }
}