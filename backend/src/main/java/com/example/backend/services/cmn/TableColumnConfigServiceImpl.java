package com.example.backend.services.cmn;

import com.example.backend.DTOs.cmn.TableColumnConfigResponse;
import com.example.backend.models.cmn.TableColumnConfigMaster;
import com.example.backend.repository.cmn.TableColumnConfigRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TableColumnConfigServiceImpl implements TableColumnConfigService{

    private final TableColumnConfigRepository columnConfigRepository;

    public TableColumnConfigServiceImpl(TableColumnConfigRepository columnConfigRepository) {
        this.columnConfigRepository = columnConfigRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public TableColumnConfigResponse getTableColumnConfigsByTableId(Long tableId){
        if(tableId == null ||  tableId == 0){
            throw new IllegalArgumentException("TableId is required");
        }

        TableColumnConfigMaster tblColList = columnConfigRepository.findByTableIdAndActiveFlag(tableId, 1);
        return TableColumnConfigResponse.builder()
                .tableId(tblColList.getTableId())
                .screenName(tblColList.getScreenName())
                .lstOfColumns(tblColList.getLstOfColumns())
                .build();
    }
}
