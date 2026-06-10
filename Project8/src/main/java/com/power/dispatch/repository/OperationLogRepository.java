package com.power.dispatch.repository;

import com.power.dispatch.document.OperationLogDoc;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.elasticsearch.annotations.Highlight;
import org.springframework.data.elasticsearch.annotations.HighlightField;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OperationLogRepository extends ElasticsearchRepository<OperationLogDoc, Long> {
    @Highlight(fields = {@HighlightField(name = "operation")})
    Page<OperationLogDoc> findByOperationContaining(String operation, Pageable pageable);

    Page<OperationLogDoc> findByUsername(String username, Pageable pageable);

    Page<OperationLogDoc> findByModule(String module, Pageable pageable);

    List<OperationLogDoc> findByCreateTimeBetween(LocalDateTime startTime, LocalDateTime endTime);
}
