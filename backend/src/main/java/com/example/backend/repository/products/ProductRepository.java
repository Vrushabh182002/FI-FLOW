package com.example.backend.repository.products;

import com.example.backend.models.products.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository  extends JpaRepository<Product, Integer> {

    // Listing all products which are active
    List<Product> findAllByActiveFlagOrderByIdDesc(Integer activeFlag);

    // Listing 1 product by id and active flag
    Optional<Product> findByIdAndActiveFlag(Integer id, Integer activeFlag);

    // Check whether a product code already exists and is active
    boolean existsByCodeAndActiveFlag(String code, Integer activeFlag);

    // Check whether a product code already exists, is active and it's id not null
    boolean existsByCodeAndActiveFlagAndIdNot(String code, Integer activeFlag, Integer id);

    // Find a product using its unique code
    Optional<Product> findByCode(String code);
}
