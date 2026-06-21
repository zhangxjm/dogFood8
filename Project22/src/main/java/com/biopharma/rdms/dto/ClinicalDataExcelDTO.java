package com.biopharma.rdms.dto;

import com.alibaba.excel.annotation.ExcelProperty;
import lombok.Data;

import java.time.LocalDate;

@Data
public class ClinicalDataExcelDTO {

    @ExcelProperty("患者编号")
    private String patientId;

    @ExcelProperty("药品名称")
    private String drugName;

    @ExcelProperty("就诊日期")
    private LocalDate visitDate;

    @ExcelProperty("参数名称")
    private String parameterName;

    @ExcelProperty("参数值")
    private String parameterValue;

    @ExcelProperty("单位")
    private String unit;

    @ExcelProperty("备注")
    private String remark;
}
