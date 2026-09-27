package com.example.backend.services.profile;

import com.example.backend.DTOs.profile.ProfileInfo;
import com.example.backend.models.auth.User;
import com.example.backend.repository.profile.ProfileRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProfileService {

    private final ProfileRepository profileRepository;

    public ProfileService(ProfileRepository profileRepository) {
        this.profileRepository = profileRepository;
    }

    // Get All Profile Information
    public List<ProfileInfo> getProfileInfo(){
        return profileRepository.findAll().stream().map(this::toProfileInfo).toList();
    }

    // Get Profile Information By Id
    public ProfileInfo getProfileById(Integer id) {
        return profileRepository.findById(id).map(this::toProfileInfo).orElseThrow(() -> new RuntimeException("Profile not found with id: " + id));
    }

    // Mapping the profile information
    private ProfileInfo toProfileInfo(User profile) {
        ProfileInfo profileInfo = new ProfileInfo();
        profileInfo.setName(profile.getName());
        profileInfo.setEmail(profile.getEmail());
        profileInfo.setUsername(profile.getUsername());
        profileInfo.setRole(profile.getRole());
        return profileInfo;
    }
}