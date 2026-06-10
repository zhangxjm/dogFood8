package com.power.dispatch.document;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.DateFormat;
import org.springframework.data.elasticsearch.annotations.Document;
import org.springframework.data.elasticsearch.annotations.Field;
import org.springframework.data.elasticsearch.annotations.FieldType;
import java.time.LocalDateTime;

@Data
@Document(indexName = "control_command_idx")
public class ControlCommandDoc {
    @Id
    private Long id;

    @Field(type = FieldType.Keyword)
    private String commandNo;

    @Field(type = FieldType.Keyword)
    private String commandType;

    @Field(type = FieldType.Keyword)
    private String targetType;

    @Field(type = FieldType.Keyword)
    private String targetCode;

    @Field(type = FieldType.Text, analyzer = "ik_max_word", searchAnalyzer = "ik_smart")
    private String targetName;

    @Field(type = FieldType.Text, analyzer = "ik_max_word", searchAnalyzer = "ik_smart")
    private String commandContent;

    @Field(type = FieldType.Text, analyzer = "ik_max_word", searchAnalyzer = "ik_smart")
    private String issuerName;

    @Field(type = FieldType.Date, format = DateFormat.date_hour_minute_second)
    private LocalDateTime issueTime;

    @Field(type = FieldType.Integer)
    private Integer approveStatus;

    @Field(type = FieldType.Integer)
    private Integer executeStatus;

    @Field(type = FieldType.Keyword)
    private String commandHash;

    @Field(type = FieldType.Date, format = DateFormat.date_hour_minute_second)
    private LocalDateTime createTime;
}
