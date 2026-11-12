package com.example.backend.models.cmn;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "lookup_master")
@Getter
@Setter
@NoArgsConstructor
public class lookupMaster {

    @Id
    @Column(name = "lookup_id")
    private Long lookupId;

    @Column(name = "parent_id")
    private Long parentId;

    @Column(name = "lookup_code", nullable = false, length = 255)
    private String lookupCode;

    @Column(name = "lookup_name", nullable = false, length = 255)
    private String lookupName;

    @Column(name = "active_flag", nullable = false)
    private Integer activeFlag;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;
}