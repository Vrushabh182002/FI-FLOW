package com.example.backend.repository.products;

import com.example.backend.models.products.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProductRepository  extends JpaRepository<Product, Integer> {

    // Check whether a product code already exists
    boolean existsByCode(String code);

    // Find a product using its unique code
    Optional<Product> findByCode(String code);
}
