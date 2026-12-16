package com.example.backend.controllers.cmn;

import com.example.backend.DTOs.cmn.TableColumnConfigResponse;
import com.example.backend.common.ApiResponse;
import com.example.backend.services.cmn.TableColumnConfigService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/cmn-table-column-configs")
public class TableColumnConfigController {
    private final TableColumnConfigService Service;

    public TableColumnConfigController(TableColumnConfigService Service) {
        this.Service = Service;
    }

    @GetMapping("/{tableId}")
    public ResponseEntity<ApiResponse<TableColumnConfigResponse>> getTableColumnConfig(@PathVariable Long tableId){
        TableColumnConfigResponse data = Service.getTableColumnConfigsByTableId(tableId);
        ApiResponse<TableColumnConfigResponse> response = ApiResponse.success(
                HttpStatus.OK.value(),
                "Column config retrieved successfully",
                data
        );
        return ResponseEntity.ok(response);
    }
}
