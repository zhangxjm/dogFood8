package com.biopharma.rdms.service;

import com.biopharma.rdms.entity.DataTrace;
import com.biopharma.rdms.repository.DataTraceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DataTraceService {

    @Autowired
    private DataTraceRepository dataTraceRepository;

    public List<DataTrace> list() {
        return dataTraceRepository.findAll();
    }

    public List<DataTrace> listByTableAndRecordId(String tableName, Long recordId) {
        return dataTraceRepository.findByTableNameAndRecordId(tableName, recordId);
    }

    public DataTrace save(DataTrace dataTrace) {
        return dataTraceRepository.save(dataTrace);
    }
}
