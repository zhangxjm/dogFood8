package com.biopharma.rdms.dto;

import com.alibaba.excel.annotation.ExcelProperty;
import lombok.Data;

import java.time.LocalDate;

@Data
public class ReagentExcelDTO {

    @ExcelProperty("名称")
    private String name;

    @ExcelProperty("编码")
    private String code;

    @ExcelProperty("类型")
    private String type;

    @ExcelProperty("规格")
    private String specification;

    @ExcelProperty("数量")
    private Double quantity;

    @ExcelProperty("单位")
    private String unit;

    @ExcelProperty("供应商")
    private String supplier;

    @ExcelProperty("批号")
    private String batchNo;

    @ExcelProperty("有效期")
    private LocalDate expireDate;
}
