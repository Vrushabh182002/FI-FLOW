package com.example.backend.repository.users;

import com.example.backend.models.auth.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UsersRepository extends JpaRepository<User, Integer> {
    List<User> findAllByActiveFlag(Integer activeFlag);
    boolean existsByUsername(String username);
    Optional<User> findByEmail(String email);
    Optional<User> findByIdAndActiveFlag(Integer id, Integer activeFlag);
}