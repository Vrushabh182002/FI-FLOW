package com.example.backend.repository.cmn;

import com.example.backend.models.cmn.lookupMaster;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface lookupRepository extends JpaRepository<lookupMaster, Long> {
    List<lookupMaster> findByParentIdAndActiveFlagOrderByLookupNameAsc(Long parentId, Integer activeFlag);
}