package com.example.backend.services.cmn;

import com.example.backend.DTOs.cmn.lookupResponse;
import com.example.backend.models.cmn.lookupMaster;
import com.example.backend.repository.cmn.lookupRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class lookupServiceImpl implements lookupService{

    private final lookupRepository lookupRepository;

    public lookupServiceImpl(lookupRepository lookupRepository) {
        this.lookupRepository = lookupRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<lookupResponse> getLookupValuesByParentId(Long parentId) {

        List<lookupMaster> lookupList = lookupRepository.findByParentIdAndActiveFlagOrderByLookupNameAsc(parentId, 1);
        return lookupList.stream().map(lookup -> new lookupResponse(
                        lookup.getLookupId(),
                        lookup.getLookupCode(),
                        lookup.getLookupName()
                )).toList();
    }
}