package com.example.backend.controllers.cmn;

import com.example.backend.DTOs.cmn.lookupResponse;
import com.example.backend.common.ApiResponse;
import com.example.backend.services.cmn.lookupService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/cmn-lookups")
public class lookupController {
    private final lookupService lookupService;

    public lookupController(lookupService lookupService) {
        this.lookupService = lookupService;
    }

    @GetMapping("/{parentId}")
    public ResponseEntity<ApiResponse<List<lookupResponse>>> getLookupValues(@PathVariable Long parentId) {

        List<lookupResponse> data = lookupService.getLookupValuesByParentId(parentId);
        ApiResponse<List<lookupResponse>> response = ApiResponse.success(
                HttpStatus.OK.value(),
                "Details fetched Successfully",
                data
        );
        return ResponseEntity.ok(response);
    }
}
