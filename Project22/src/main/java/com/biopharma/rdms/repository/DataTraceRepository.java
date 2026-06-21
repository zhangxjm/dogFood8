package com.biopharma.rdms.repository;

import com.biopharma.rdms.entity.DataTrace;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DataTraceRepository extends JpaRepository<DataTrace, Long> {

    List<DataTrace> findByTableNameAndRecordId(String tableName, Long recordId);

    List<DataTrace> findByTableName(String tableName);
}
