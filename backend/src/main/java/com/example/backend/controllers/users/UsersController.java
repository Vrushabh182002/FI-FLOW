package com.example.backend.controllers.profile;

import com.example.backend.DTOs.profile.ProfileInfo;
import com.example.backend.services.profile.ProfileService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping("/all-users")
    public ResponseEntity<List<ProfileInfo>> getProfileInfo(){
        return
    }

    @PostMapping("/{id}")
    public ResponseEntity<ProfileInfo> getProfileInfo(@PathVariable Integer id){
    }
}
