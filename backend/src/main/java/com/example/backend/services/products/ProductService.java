package com.example.backend.services.products;

import com.example.backend.DTOs.products.ProductCreateRequest;
import com.example.backend.models.products.Product;
import com.example.backend.models.products.ProductImage;
import com.example.backend.repository.products.ProductImageRepository;
import com.example.backend.repository.products.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;

    public ProductService(
            ProductRepository productRepository,
            ProductImageRepository productImageRepository
    ) {
        this.productRepository = productRepository;
        this.productImageRepository = productImageRepository;
    }

    @Transactional
    public Product createProduct(ProductCreateRequest request) {

        // 1. Validate request sections
        if (request == null
                || request.getBasicInfo() == null
                || request.getSpecifications() == null
                || request.getPackaging() == null
                || request.getMedia() == null) {
            throw new IllegalArgumentException(
                    "Product information is incomplete."
            );
        }

        // 2. Validate product code
        String code = request.getBasicInfo().getCode();

        if (code == null || code.isBlank()) {
            throw new IllegalArgumentException(
                    "Product code is required."
            );
        }

        if (productRepository.existsByCode(code)) {
            throw new IllegalArgumentException(
                    "Product code already exists: " + code
            );
        }

        // 3. Validate gallery images
        List<ProductCreateRequest.GalleryImage> galleryImages =
                request.getMedia().getGalleryImages();

        String primaryImageUrl = request.getMedia().getPrimaryImageUrl();

        if (galleryImages == null || galleryImages.isEmpty()) {
            throw new IllegalArgumentException(
                    "At least one product image is required."
            );
        }

        if (primaryImageUrl == null || primaryImageUrl.isBlank()) {
            throw new IllegalArgumentException(
                    "Primary image is required."
            );
        }

        // 4. Ensure the primary URL matches exactly one gallery image
        long primaryImageCount = galleryImages.stream()
                .filter(image -> image != null
                        && primaryImageUrl.equals(image.getUrl()))
                .count();

        if (primaryImageCount != 1) {
            throw new IllegalArgumentException(
                    "Primary image must match exactly one gallery image."
            );
        }

        // 5. Validate image data and duplicate file IDs
        Set<String> fileIds = new HashSet<>();

        for (ProductCreateRequest.GalleryImage image : galleryImages) {

            if (image == null
                    || image.getFileId() == null
                    || image.getFileId().isBlank()
                    || image.getUrl() == null
                    || image.getUrl().isBlank()) {
                throw new IllegalArgumentException(
                        "Every gallery image must have a file ID and URL."
                );
            }

            if (!fileIds.add(image.getFileId())) {
                throw new IllegalArgumentException(
                        "Duplicate image file ID: " + image.getFileId()
                );
            }

            if (productImageRepository.existsByFileId(image.getFileId())) {
                throw new IllegalArgumentException(
                        "This image is already associated with a product: "
                                + image.getFileId()
                );
            }
        }

        // 6. Map basic information
        Product product = new Product();

        product.setName(request.getBasicInfo().getName());
        product.setCode(code);
        product.setDescription(request.getBasicInfo().getDescription());

        // 7. Map product classification
        product.setCategory(request.getBasicInfo().getCategory());
        product.setSeries(request.getBasicInfo().getSeries());
        product.setStatus(request.getBasicInfo().getStatus());

        // 8. Map specifications
        product.setLengthMm(request.getSpecifications().getLengthMm());
        product.setWidthMm(request.getSpecifications().getWidthMm());
        product.setThicknessMm(request.getSpecifications().getThicknessMm());
        product.setSurfaceFinish(
                request.getSpecifications().getSurfaceFinish()
        );
        product.setNumberOfFaces(
                request.getSpecifications().getNumberOfFaces()
        );
        product.setRecommendedApplications(
                request.getSpecifications().getRecommendedApplications()
        );

        // 9. Map packaging
        product.setUnitsPerBox(request.getPackaging().getUnitsPerBox());
        product.setCoveragePerBoxSqFt(
                request.getPackaging().getCoveragePerBoxSqFt()
        );
        product.setWeightPerBoxKg(
                request.getPackaging().getWeightPerBoxKg()
        );

        // 10. Map gallery images
        for (int i = 0; i < galleryImages.size(); i++) {

            ProductCreateRequest.GalleryImage imageRequest =
                    galleryImages.get(i);

            ProductImage productImage = new ProductImage();

            productImage.setFileId(imageRequest.getFileId());
            productImage.setUrl(imageRequest.getUrl());
            productImage.setName(imageRequest.getName());

            // Derive primary status from the supplied primary URL
            productImage.setIsPrimary(
                    primaryImageUrl.equals(imageRequest.getUrl())
            );

            // Preserve the order received from Angular
            productImage.setDisplayOrder(i);

            // Keep both sides of the relationship synchronized
            product.addImage(productImage);
        }

        // 11. Save product and its images
        // CascadeType.ALL persists the associated images.
        return productRepository.save(product);
    }
}