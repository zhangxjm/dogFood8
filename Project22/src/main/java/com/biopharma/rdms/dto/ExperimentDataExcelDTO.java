package com.biopharma.rdms.dto;

import com.alibaba.excel.annotation.ExcelProperty;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ExperimentDataExcelDTO {

    @ExcelProperty("实验名称")
    private String experimentName;

    @ExcelProperty("参数名称")
    private String parameterName;

    @ExcelProperty("参数值")
    private String parameterValue;

    @ExcelProperty("单位")
    private String unit;

    @ExcelProperty("记录时间")
    private LocalDateTime recordedAt;

    @ExcelProperty("备注")
    private String remark;
}
