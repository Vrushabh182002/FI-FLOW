package com.example.backend.models.products;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "product_images",indexes = {@Index(name = "idx_product_images_product_id",columnList = "product_id")})
@Getter
@Setter
@NoArgsConstructor
public class ProductImage {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Integer id;

  // ImageKit information
  @Column(name = "imagekit_file_id",nullable = false,unique = true,length = 255)
  private String fileId;

  @Column(name = "image_url", nullable = false, columnDefinition = "TEXT")
  private String url;

  @Column(name = "image_name", length = 255)
  private String name;

  @Column(name = "image_path", columnDefinition = "TEXT")
  private String filePath;

  // Image management
  @Column(name = "is_primary", nullable = false)
  private Boolean isPrimary = false;

  @Column(name = "display_order", nullable = false)
  private Integer displayOrder = 0;

  // Product relationship
  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "product_id",nullable = false,foreignKey = @ForeignKey(name = "fk_product_images_product"))
  private Product product;
}