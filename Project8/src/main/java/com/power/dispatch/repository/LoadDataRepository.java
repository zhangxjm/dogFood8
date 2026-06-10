package com.power.dispatch.repository;

import com.power.dispatch.document.LoadDataDoc;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.elasticsearch.annotations.Highlight;
import org.springframework.data.elasticsearch.annotations.HighlightField;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface LoadDataRepository extends ElasticsearchRepository<LoadDataDoc, Long> {
    List<LoadDataDoc> findByRegionCodeAndDataTimeBetween(String regionCode, LocalDateTime startTime, LocalDateTime endTime);

    @Highlight(fields = {@HighlightField(name = "regionName")})
    Page<LoadDataDoc> findByRegionNameContaining(String regionName, Pageable pageable);

    Page<LoadDataDoc> findByLoadLevel(Integer loadLevel, Pageable pageable);

    List<LoadDataDoc> findTop100ByOrderByCreateTimeDesc();
}
