package com.example.backend.repository.cmn;

import com.example.backend.models.cmn.TableColumnConfigMaster;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TableColumnConfigRepository extends JpaRepository<TableColumnConfigMaster, Integer> {
    TableColumnConfigMaster findByTableIdAndActiveFlag(Long tableId, Integer activeFlag);
}
