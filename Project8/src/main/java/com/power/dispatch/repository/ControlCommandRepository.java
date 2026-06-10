package com.power.dispatch.repository;

import com.power.dispatch.document.ControlCommandDoc;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.elasticsearch.annotations.Highlight;
import org.springframework.data.elasticsearch.annotations.HighlightField;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ControlCommandRepository extends ElasticsearchRepository<ControlCommandDoc, Long> {
    @Highlight(fields = {
        @HighlightField(name = "targetName"),
        @HighlightField(name = "commandContent")
    })
    Page<ControlCommandDoc> findByCommandContentContainingOrTargetNameContaining(String content, String targetName, Pageable pageable);

    Page<ControlCommandDoc> findByApproveStatus(Integer approveStatus, Pageable pageable);

    Page<ControlCommandDoc> findByExecuteStatus(Integer executeStatus, Pageable pageable);

    List<ControlCommandDoc> findByCommandNo(String commandNo);

    List<ControlCommandDoc> findByIssueTimeBetween(LocalDateTime startTime, LocalDateTime endTime);
}
