package com.example.backend.services.cmn;

import com.example.backend.DTOs.cmn.lookupResponse;

import java.util.List;

public interface lookupService {

    List<lookupResponse> getLookupValuesByParentId(Long parentId);

}