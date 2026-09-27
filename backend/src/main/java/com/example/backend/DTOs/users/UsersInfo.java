package com.example.backend.DTOs.profile;

import com.example.backend.models.auth.Role;
import lombok.*;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ProfileInfo {

    private String name;
    private String username;
    private String email;
    private Role role;

}