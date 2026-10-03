package com.example.backend.DTOs.auth;

import lombok.Data;

@Data
public class UserExistResponse {

    private boolean exists;

    public UserExistResponse(boolean b) {
        this.exists = b;
    }
}