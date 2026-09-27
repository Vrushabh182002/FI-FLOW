package com.example.backend.DTOs.users;

import com.example.backend.models.auth.Role;
import lombok.*;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UsersInfo {

    private Long id;
    private String name;
    private String username;
    private String email;
    private Role role;

}