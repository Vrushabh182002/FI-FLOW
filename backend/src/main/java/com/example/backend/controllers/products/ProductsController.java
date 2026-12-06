
package com.example.backend.controllers.products;

import com.example.backend.DTOs.products.ProductCreateRequest;
import com.example.backend.DTOs.products.ProductResponse;
import com.example.backend.common.ApiResponse;
import com.example.backend.models.products.Product;
import com.example.backend.services.products.ProductService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductsController {

    private final ProductService productService;

    @PostMapping("/create-product")
    public ResponseEntity<ApiResponse<Integer>> createProduct(
            @Valid @RequestBody ProductCreateRequest request
    ) {

        Product product = productService.createProduct(request);

        ApiResponse<Integer> response = ApiResponse.success(
                HttpStatus.CREATED.value(),
                "Product created successfully",
                product.getId()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("all-products")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getAllProducts(){
        List<ProductResponse> products = productService.getAllActiveProducts();
        return ResponseEntity.ok(
                ApiResponse.success(HttpStatus.OK.value(),
                        "All products fetched successfully",
                        products)
        );
    }

    @GetMapping("/{productId}")
    public ResponseEntity<ApiResponse<ProductResponse>> getProductById(@PathVariable Integer productId) {
        ProductResponse product = productService.getProductById(productId);
        return ResponseEntity.ok(
                ApiResponse.success(HttpStatus.OK.value(), "Product fetched successfully", product)
        );
    }

    @PostMapping("/update-product/{productId}")
    public ResponseEntity<ApiResponse<Integer>> updateProduct(
            @PathVariable Integer productId,
            @Valid @RequestBody ProductCreateRequest request
    ) {
        Product updatedProduct = productService.updateProductById(productId, request);
        return ResponseEntity.ok(
                ApiResponse.success(HttpStatus.OK.value(), "Product updated successfully", updatedProduct.getId())
        );
    }

    @PostMapping("/{productId}/deactivate")
    public ResponseEntity<ApiResponse<Void>> deactivateProduct(@PathVariable Integer productId) {
        productService.deactivateProductById(productId);
        return ResponseEntity.ok(
                ApiResponse.success(HttpStatus.OK.value(), "Product deleted successfully", null)
        );
    }
}