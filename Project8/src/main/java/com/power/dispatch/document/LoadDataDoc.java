package com.power.dispatch.document;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.DateFormat;
import org.springframework.data.elasticsearch.annotations.Document;
import org.springframework.data.elasticsearch.annotations.Field;
import org.springframework.data.elasticsearch.annotations.FieldType;
import java.time.LocalDateTime;

@Data
@Document(indexName = "load_data_idx")
public class LoadDataDoc {
    @Id
    private Long id;

    @Field(type = FieldType.Keyword)
    private String regionCode;

    @Field(type = FieldType.Text, analyzer = "ik_max_word", searchAnalyzer = "ik_smart")
    private String regionName;

    @Field(type = FieldType.Date, format = DateFormat.date_hour_minute_second)
    private LocalDateTime dataTime;

    @Field(type = FieldType.Double)
    private Double activeLoad;

    @Field(type = FieldType.Double)
    private Double reactiveLoad;

    @Field(type = FieldType.Double)
    private Double voltage;

    @Field(type = FieldType.Double)
    private Double current;

    @Field(type = FieldType.Double)
    private Double powerFactor;

    @Field(type = FieldType.Integer)
    private Integer loadLevel;

    @Field(type = FieldType.Date, format = DateFormat.date_hour_minute_second)
    private LocalDateTime createTime;
}
