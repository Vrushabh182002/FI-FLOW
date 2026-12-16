package com.example.backend.models.cmn;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Entity
@Table(name = "table_column_configs")
@Getter
@Setter
@NoArgsConstructor
public class TableColumnConfigMaster {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "table_id", nullable = false, unique = true)
    private Long tableId;

    @Column(name = "screen_name", nullable = false, length = 150)
    private String screenName;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "columns_json", nullable = false, columnDefinition = "jsonb")
    private List<Map<String, Object>> lstOfColumns = new ArrayList<>();

    @Column(name = "active_flag", nullable = false)
    private Integer activeFlag = 1;
}
