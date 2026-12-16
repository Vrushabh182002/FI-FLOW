package com.example.backend.services.cmn;

import com.example.backend.DTOs.cmn.TableColumnConfigResponse;

import java.util.List;

public interface TableColumnConfigService {
    TableColumnConfigResponse getTableColumnConfigsByTableId(Long tableId);
}
