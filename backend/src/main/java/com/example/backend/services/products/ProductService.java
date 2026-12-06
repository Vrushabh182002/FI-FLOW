package com.example.backend.services.products;

import com.example.backend.DTOs.products.ProductCreateRequest;
import com.example.backend.DTOs.products.ProductResponse;
import com.example.backend.models.products.Product;
import com.example.backend.models.products.ProductImage;
import com.example.backend.repository.products.ProductImageRepository;
import com.example.backend.repository.products.ProductRepository;
import com.example.backend.services.imagekit.ImageKitService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class ProductService {

        private final ProductRepository productRepository;
        private final ProductImageRepository productImageRepository;
        private final ImageKitService imageKitService;

        public ProductService(
                        ProductRepository productRepository,
                        ProductImageRepository productImageRepository,
                        ImageKitService imageKitService) {
                this.productRepository = productRepository;
                this.productImageRepository = productImageRepository;
                this.imageKitService = imageKitService;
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
                                        "Product information is incomplete.");
                }

                // 2. Validate required fields
                validateRequiredFields(request);

                // 3. Validate and normalize product code (null-safe)
                String rawCode = request.getBasicInfo().getCode();

                if (rawCode == null || rawCode.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Product code is required.");
                }

                String code = rawCode.trim();

                if (productRepository.existsByCodeAndActiveFlag(code, 1)) {
                        throw new IllegalArgumentException(
                                        "Product code already exists: " + code);
                }

                // 4. Validate gallery (null-safe)
                List<ProductCreateRequest.GalleryImage> galleryImages = request.getMedia().getGalleryImages();

                if (galleryImages == null || galleryImages.isEmpty()) {
                        throw new IllegalArgumentException(
                                        "At least one product image is required.");
                }

                String rawPrimaryImageUrl = request.getMedia().getPrimaryImageUrl();
                String primaryImageUrl = rawPrimaryImageUrl.trim().split("\\?")[0];

                if (rawPrimaryImageUrl == null || rawPrimaryImageUrl.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Primary image is required.");
                }

                // String primaryImageUrl = rawPrimaryImageUrl.trim();

                // 5. Verify gallery images using ImageKit metadata
                Set<String> fileIds = new HashSet<>();
                Set<String> verifiedUrls = new HashSet<>();

                List<ImageKitService.VerifiedProductImage> verifiedImages = new ArrayList<>();

                for (ProductCreateRequest.GalleryImage image : galleryImages) {

                        if (image == null
                                        || image.getFileId() == null
                                        || image.getFileId().isBlank()
                                        || image.getUrl() == null
                                        || image.getUrl().isBlank()
                                        || image.getName() == null
                                        || image.getName().isBlank()) {

                                throw new IllegalArgumentException(
                                                "Every gallery image must have a file ID, URL and name.");
                        }

                        String fileId = image.getFileId().trim();
                        String imageUrl = image.getUrl().trim();
                        String imageName = image.getName().trim();

                        // Check duplicate file IDs in the current request
                        if (!fileIds.add(fileId)) {
                                throw new IllegalArgumentException(
                                                "Duplicate image file ID: " + fileId);
                        }

                        // Check whether image is already associated with a product
                        if (productImageRepository.existsByFileIdAndProductActiveFlag(fileId, 1)) {
                                throw new IllegalArgumentException(
                                                "This image is already associated with a product: "
                                                                + fileId);
                        }

                        // Retrieve and verify ImageKit metadata
                        ImageKitService.VerifiedProductImage verifiedImage = imageKitService.verifyProductImage(
                                        fileId,
                                        imageUrl,
                                        imageName);

                        String verifiedFileId = verifiedImage.fileId()
                                        .orElseThrow(() -> new IllegalArgumentException(
                                                        "ImageKit did not return a file ID."));

                        String verifiedUrl = verifiedImage.url()
                                        .orElseThrow(() -> new IllegalArgumentException(
                                                        "ImageKit did not return an image URL."));

                        verifiedImage.name()
                                        .orElseThrow(() -> new IllegalArgumentException(
                                                        "ImageKit did not return an image name."));

                        if (!verifiedFileId.equals(fileId)) {
                                throw new IllegalArgumentException(
                                                "Verified ImageKit file ID does not match the request.");
                        }

                        // Prevent duplicate verified URLs
                        if (!verifiedUrls.add(verifiedUrl.trim())) {
                                throw new IllegalArgumentException(
                                                "Duplicate image URL in the gallery.");
                        }

                        verifiedImages.add(verifiedImage);
                }

                // 6. Validate primary image against verified URLs
                long primaryImageCount = verifiedImages.stream().filter(image -> image.url()
                                .map(url -> url.trim().split("\\?")[0].equals(primaryImageUrl))
                                .orElse(false)).count();

                if (primaryImageCount != 1) {
                        throw new IllegalArgumentException(
                                        "Primary image must match exactly one verified gallery image.");
                }

                // 7. Map basic information
                Product product = new Product();

                product.setName(request.getBasicInfo().getName().trim());
                product.setCode(code);
                product.setDescription(request.getBasicInfo().getDescription());

                // 8. Map classification
                product.setCategory(request.getBasicInfo().getCategory());
                product.setSeries(request.getBasicInfo().getSeries());
                product.setStatus(request.getBasicInfo().getStatus());

                // 9. Map specifications
                product.setLengthMm(request.getSpecifications().getLengthMm());
                product.setWidthMm(request.getSpecifications().getWidthMm());
                product.setThicknessMm(request.getSpecifications().getThicknessMm());

                product.setSurfaceFinish(request.getSpecifications().getSurfaceFinish());

                product.setNumberOfFaces(request.getSpecifications().getNumberOfFaces());

                product.setRecommendedApplications(request.getSpecifications().getRecommendedApplications());

                // 10. Map packaging
                product.setUnitsPerBox(request.getPackaging().getUnitsPerBox());

                product.setCoveragePerBoxSqFt(request.getPackaging().getCoveragePerBoxSqFt());

                product.setWeightPerBoxKg(request.getPackaging().getWeightPerBoxKg());

                // 11. Map verified ImageKit images
                for (int i = 0; i < verifiedImages.size(); i++) {

                        ImageKitService.VerifiedProductImage verifiedImage = verifiedImages.get(i);

                        ProductImage productImage = new ProductImage();

                        productImage.setFileId(verifiedImage.fileId().orElseThrow());

                        productImage.setUrl(verifiedImage.url().orElseThrow());

                        productImage.setName(verifiedImage.name().orElseThrow());

                        productImage.setFilePath(verifiedImage.filePath().orElse(null));

                        // Determine primary image using verified URL
                        productImage.setIsPrimary(verifiedImage.url()
                                .map(url -> url.trim().split("\\?")[0].equals(primaryImageUrl))
                                .orElse(false));

                        // Preserve gallery order
                        productImage.setDisplayOrder(i);

                        // Maintain bidirectional relationship
                        product.addImage(productImage);
                }

                // 12. Save product and associated images
                // CascadeType.ALL persists ProductImage entities.
                return productRepository.save(product);
        }

        @Transactional(readOnly = true)
        public List<ProductResponse> getAllActiveProducts() {
                return productRepository.findAllByActiveFlagOrderByIdDesc(1)
                        .stream()
                        .map(this::mapToResponse)
                        .toList();
        }

        private ProductResponse mapToResponse(Product product) {
                String primaryUrl = product.getImages().stream()
                        .filter(img -> Boolean.TRUE.equals(img.getIsPrimary()))
                        .map(ProductImage::getUrl)
                        .findFirst()
                        .orElse("");

                List<ProductResponse.GalleryImage> gallery = product.getImages().stream()
                        .map(img -> ProductResponse.GalleryImage.builder()
                                .fileId(img.getFileId())
                                .url(img.getUrl())
                                .name(img.getName())
                                .isPrimary(img.getIsPrimary())
                                .displayOrder(img.getDisplayOrder())
                                .build())
                        .toList();

                return ProductResponse.builder()
                        .id(product.getId())
                        .name(product.getName())
                        .code(product.getCode())
                        .activeFlag(product.getActiveFlag())
                        .basicInfo(ProductResponse.BasicInfo.builder()
                                .name(product.getName())
                                .code(product.getCode())
                                .description(product.getDescription())
                                .category(product.getCategory())
                                .series(product.getSeries())
                                .status(product.getStatus())
                                .build())
                        .specifications(ProductResponse.Specifications.builder()
                                .lengthMm(product.getLengthMm())
                                .widthMm(product.getWidthMm())
                                .thicknessMm(product.getThicknessMm())
                                .surfaceFinish(product.getSurfaceFinish())
                                .numberOfFaces(product.getNumberOfFaces())
                                .recommendedApplications(product.getRecommendedApplications())
                                .build())
                        .packaging(ProductResponse.Packaging.builder()
                                .unitsPerBox(product.getUnitsPerBox())
                                .coveragePerBoxSqFt(product.getCoveragePerBoxSqFt())
                                .weightPerBoxKg(product.getWeightPerBoxKg())
                                .build())
                        .media(ProductResponse.Media.builder()
                                .primaryImageUrl(primaryUrl)
                                .galleryImages(gallery)
                                .build())
                        .build();
        }

        @Transactional(readOnly = true)
        public ProductResponse getProductById(Integer id) {
                Product product = productRepository.findByIdAndActiveFlag(id, 1)
                        .orElseThrow(() -> new IllegalArgumentException("Active product not found with ID: " + id));
                return mapToResponse(product);
        }

        @Transactional
        public Product updateProductById(Integer oldProductId, ProductCreateRequest request) {
                // 1. Fetch existing active product
                Product existingProduct = productRepository.findByIdAndActiveFlag(oldProductId, 1)
                        .orElseThrow(() -> new IllegalArgumentException("Active product not found with ID: " + oldProductId));

                // 2. Validate incoming request
                if (request == null || request.getBasicInfo() == null || request.getSpecifications() == null
                        || request.getPackaging() == null || request.getMedia() == null) {
                        throw new IllegalArgumentException("Product information is incomplete.");
                }
                validateRequiredFields(request);

                String code = request.getBasicInfo().getCode().trim();
                if (productRepository.existsByCodeAndActiveFlagAndIdNot(code, 1, oldProductId)) {
                        throw new IllegalArgumentException("Product code already exists: " + code);
                }

                // 3. Deactivate the old record and flush immediately so the partial unique index frees up `code`
                existingProduct.setActiveFlag(0);
                productRepository.saveAndFlush(existingProduct);

                // 4. Create and save the new active record (active = 1)
                // Reuses your existing createProduct logic (which now checks active = 1)
                return createProduct(request);
        }

        @Transactional
        public void deactivateProductById(Integer id) {
                Product product = productRepository.findByIdAndActiveFlag(id, 1)
                        .orElseThrow(() -> new IllegalArgumentException("Active product not found with ID: " + id));

                product.setActiveFlag(0);
                productRepository.save(product);
        }



        private void validateRequiredFields(ProductCreateRequest request) {

                var basic = request.getBasicInfo();
                var specs = request.getSpecifications();
                var packaging = request.getPackaging();

                if (basic.getName() == null || basic.getName().isBlank()
                                || basic.getCategory() == null
                                || basic.getSeries() == null
                                || basic.getStatus() == null) {

                        throw new IllegalArgumentException(
                                        "Required basic product information is missing.");
                }

                if (specs.getLengthMm() == null
                                || specs.getWidthMm() == null
                                || specs.getThicknessMm() == null
                                || specs.getSurfaceFinish() == null
                                || specs.getNumberOfFaces() == null) {

                        throw new IllegalArgumentException(
                                        "Required product specifications are missing.");
                }

                if (packaging.getUnitsPerBox() == null
                                || packaging.getCoveragePerBoxSqFt() == null
                                || packaging.getWeightPerBoxKg() == null) {

                        throw new IllegalArgumentException(
                                        "Required packaging information is missing.");
                }

                if (packaging.getUnitsPerBox() <= 0
                                || packaging.getCoveragePerBoxSqFt().signum() <= 0
                                || packaging.getWeightPerBoxKg().signum() <= 0
                                || specs.getLengthMm() <= 0
                                || specs.getWidthMm() <= 0
                                || specs.getThicknessMm().signum() <= 0
                                || specs.getNumberOfFaces() <= 0) {

                        throw new IllegalArgumentException(
                                        "Product dimensions and packaging values must be positive.");
                }
        }
}