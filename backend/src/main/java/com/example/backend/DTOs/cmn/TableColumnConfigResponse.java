package com.example.backend.DTOs.cmn;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TableColumnConfigResponse {
    private Long tableId;
    private String screenName;
    private List lstOfColumns;
}
