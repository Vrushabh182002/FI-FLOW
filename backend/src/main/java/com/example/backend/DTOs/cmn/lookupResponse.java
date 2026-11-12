package com.example.backend.DTOs.cmn;
import com.example.backend.models.auth.Role;
import jakarta.validation.constraints.*;
import lombok.*;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class lookupResponse {
    @NotBlank(message = "Lookup Id is required")
    Long lookupId;

    @NotBlank(message = "Lookup Code is required")
    String lookupCode;

    @NotBlank(message = "Lookup Name is required")
    String lookupName;
}