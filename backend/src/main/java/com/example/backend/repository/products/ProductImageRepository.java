package com.example.backend.repository.products;

import com.example.backend.models.products.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductImageRepository extends JpaRepository<ProductImage, Integer> {

    // Find all images belonging to a particular product
    List<ProductImage> findByProductId(Integer productId);

    // Find an image using its ImageKit file ID
    Optional<ProductImage> findByFileId(String fileId);

    // Check whether an ImageKit file ID is already associated with a product
    boolean existsByFileId(String fileId);
}