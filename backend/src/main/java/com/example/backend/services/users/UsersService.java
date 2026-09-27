package com.example.backend.services.users;

import com.example.backend.DTOs.users.UsersInfo;
import com.example.backend.models.auth.User;
import com.example.backend.repository.users.UsersRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UsersService {

    private final UsersRepository usersRepository;

    public UsersService(UsersRepository usersRepository) {
        this.usersRepository = usersRepository;
    }

    // Get All Profile Information
    public List<UsersInfo> getUserInfo(){
        return usersRepository.findAll().stream().map(this::toUserInfo).toList();
    }

    // Get Profile Information By Id
    public UsersInfo getUserById(Integer id) {
        return usersRepository.findById(id).map(this::toUserInfo).orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }

    // Mapping the profile information
    private UsersInfo toUserInfo(User profile) {
        UsersInfo usersInfo = new UsersInfo();
        usersInfo.setId(Long.valueOf(profile.getId()));
        usersInfo.setName(profile.getName());
        usersInfo.setEmail(profile.getEmail());
        usersInfo.setUsername(profile.getUsername());
        usersInfo.setRole(profile.getRole());
        return usersInfo;
    }
}