package com.example.backend.common;

import lombok.Data;

@Data
public class ApiResponse<T> {
    private final int statusCode;
    private final String message;
    private final T data;

    public static <T> ApiResponse<T> success(int statusCode, String message ,T data) {
        return new ApiResponse<>(statusCode, message, data);
    }

    public static <T> ApiResponse<T> error(int statusCode, String message) {
        return new ApiResponse<>(statusCode,message,null);
    }
}