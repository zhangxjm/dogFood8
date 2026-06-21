package com.biopharma.rdms.controller;

import com.alibaba.excel.EasyExcel;
import com.biopharma.rdms.dto.ClinicalDataExcelDTO;
import com.biopharma.rdms.dto.ExperimentDataExcelDTO;
import com.biopharma.rdms.dto.ReagentExcelDTO;
import com.biopharma.rdms.dto.Result;
import com.biopharma.rdms.entity.ClinicalData;
import com.biopharma.rdms.entity.Drug;
import com.biopharma.rdms.entity.Experiment;
import com.biopharma.rdms.entity.ExperimentData;
import com.biopharma.rdms.entity.Reagent;
import com.biopharma.rdms.service.ClinicalDataService;
import com.biopharma.rdms.service.DrugService;
import com.biopharma.rdms.service.ExperimentDataService;
import com.biopharma.rdms.service.ExperimentService;
import com.biopharma.rdms.service.ReagentService;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/excel")
public class ExcelController {

    @Autowired
    private ReagentService reagentService;

    @Autowired
    private ClinicalDataService clinicalDataService;

    @Autowired
    private ExperimentDataService experimentDataService;

    @Autowired
    private ExperimentService experimentService;

    @Autowired
    private DrugService drugService;

    @GetMapping("/export/experimentData/{experimentId}")
    public void exportExperimentData(@PathVariable Long experimentId, HttpServletResponse response) throws IOException {
        Experiment experiment = experimentService.getById(experimentId);
        String experimentName = experiment != null ? experiment.getName() : "未知实验";

        List<ExperimentData> dataList = experimentDataService.listByExperimentId(experimentId);
        List<ExperimentDataExcelDTO> dtoList = new ArrayList<>();
        for (ExperimentData data : dataList) {
            ExperimentDataExcelDTO dto = new ExperimentDataExcelDTO();
            dto.setExperimentName(experimentName);
            dto.setParameterName(data.getParameterName());
            dto.setParameterValue(data.getParameterValue());
            dto.setUnit(data.getUnit());
            dto.setRecordedAt(data.getRecordedAt());
            dto.setRemark(data.getRemark());
            dtoList.add(dto);
        }

        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        response.setCharacterEncoding("utf-8");
        String fileName = URLEncoder.encode("实验数据_" + experimentName, StandardCharsets.UTF_8).replaceAll("\\+", "%20");
        response.setHeader("Content-disposition", "attachment;filename*=utf-8''" + fileName + ".xlsx");

        EasyExcel.write(response.getOutputStream(), ExperimentDataExcelDTO.class)
                .sheet("实验数据")
                .doWrite(dtoList);
    }

    @PostMapping("/import/experimentData")
    public Result<String> importExperimentData(@RequestParam("file") MultipartFile file, @RequestParam("experimentId") Long experimentId) {
        try {
            List<ExperimentDataExcelDTO> dtoList = EasyExcel.read(file.getInputStream())
                    .head(ExperimentDataExcelDTO.class)
                    .sheet()
                    .doReadSync();

            for (ExperimentDataExcelDTO dto : dtoList) {
                ExperimentData data = new ExperimentData();
                data.setExperimentId(experimentId);
                data.setParameterName(dto.getParameterName());
                data.setParameterValue(dto.getParameterValue());
                data.setUnit(dto.getUnit());
                data.setRecordedAt(dto.getRecordedAt());
                data.setRemark(dto.getRemark());
                experimentDataService.save(data);
            }
            return Result.success("导入成功，共导入" + dtoList.size() + "条数据");
        } catch (Exception e) {
            return Result.error("导入失败: " + e.getMessage());
        }
    }

    @GetMapping("/export/reagent")
    public void exportReagent(HttpServletResponse response) throws IOException {
        List<Reagent> reagentList = reagentService.list();
        List<ReagentExcelDTO> dtoList = new ArrayList<>();
        for (Reagent reagent : reagentList) {
            ReagentExcelDTO dto = new ReagentExcelDTO();
            dto.setName(reagent.getName());
            dto.setCode(reagent.getCode());
            dto.setType(reagent.getType());
            dto.setSpecification(reagent.getSpecification());
            dto.setQuantity(reagent.getQuantity());
            dto.setUnit(reagent.getUnit());
            dto.setSupplier(reagent.getSupplier());
            dto.setBatchNo(reagent.getBatchNo());
            dto.setExpireDate(reagent.getExpireDate());
            dtoList.add(dto);
        }

        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        response.setCharacterEncoding("utf-8");
        String fileName = URLEncoder.encode("试剂列表", StandardCharsets.UTF_8).replaceAll("\\+", "%20");
        response.setHeader("Content-disposition", "attachment;filename*=utf-8''" + fileName + ".xlsx");

        EasyExcel.write(response.getOutputStream(), ReagentExcelDTO.class)
                .sheet("试剂列表")
                .doWrite(dtoList);
    }

    @PostMapping("/import/reagent")
    public Result<String> importReagent(@RequestParam("file") MultipartFile file) {
        try {
            List<ReagentExcelDTO> dtoList = EasyExcel.read(file.getInputStream())
                    .head(ReagentExcelDTO.class)
                    .sheet()
                    .doReadSync();

            for (ReagentExcelDTO dto : dtoList) {
                Reagent reagent = new Reagent();
                reagent.setName(dto.getName());
                reagent.setCode(dto.getCode());
                reagent.setType(dto.getType());
                reagent.setSpecification(dto.getSpecification());
                reagent.setQuantity(dto.getQuantity());
                reagent.setUnit(dto.getUnit());
                reagent.setSupplier(dto.getSupplier());
                reagent.setBatchNo(dto.getBatchNo());
                reagent.setExpireDate(dto.getExpireDate());
                reagentService.save(reagent);
            }
            return Result.success("导入成功，共导入" + dtoList.size() + "条数据");
        } catch (Exception e) {
            return Result.error("导入失败: " + e.getMessage());
        }
    }

    @GetMapping("/export/clinicalData")
    public void exportClinicalData(HttpServletResponse response) throws IOException {
        List<ClinicalData> dataList = clinicalDataService.list();
        List<Drug> drugList = drugService.list();
        Map<Long, String> drugMap = drugList.stream()
                .collect(Collectors.toMap(Drug::getId, Drug::getName, (k1, k2) -> k1));

        List<ClinicalDataExcelDTO> dtoList = new ArrayList<>();
        for (ClinicalData data : dataList) {
            ClinicalDataExcelDTO dto = new ClinicalDataExcelDTO();
            dto.setPatientId(data.getPatientId());
            dto.setDrugName(drugMap.getOrDefault(data.getDrugId(), ""));
            dto.setVisitDate(data.getVisitDate());
            dto.setParameterName(data.getParameterName());
            dto.setParameterValue(data.getParameterValue());
            dto.setUnit(data.getUnit());
            dto.setRemark(data.getRemark());
            dtoList.add(dto);
        }

        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        response.setCharacterEncoding("utf-8");
        String fileName = URLEncoder.encode("临床数据", StandardCharsets.UTF_8).replaceAll("\\+", "%20");
        response.setHeader("Content-disposition", "attachment;filename*=utf-8''" + fileName + ".xlsx");

        EasyExcel.write(response.getOutputStream(), ClinicalDataExcelDTO.class)
                .sheet("临床数据")
                .doWrite(dtoList);
    }

    @PostMapping("/import/clinicalData")
    public Result<String> importClinicalData(@RequestParam("file") MultipartFile file) {
        try {
            List<ClinicalDataExcelDTO> dtoList = EasyExcel.read(file.getInputStream())
                    .head(ClinicalDataExcelDTO.class)
                    .sheet()
                    .doReadSync();

            List<Drug> drugList = drugService.list();
            Map<String, Long> drugNameMap = drugList.stream()
                    .collect(Collectors.toMap(Drug::getName, Drug::getId, (k1, k2) -> k1));

            for (ClinicalDataExcelDTO dto : dtoList) {
                ClinicalData data = new ClinicalData();
                data.setPatientId(dto.getPatientId());
                data.setDrugId(drugNameMap.get(dto.getDrugName()));
                data.setVisitDate(dto.getVisitDate());
                data.setParameterName(dto.getParameterName());
                data.setParameterValue(dto.getParameterValue());
                data.setUnit(dto.getUnit());
                data.setRemark(dto.getRemark());
                clinicalDataService.save(data);
            }
            return Result.success("导入成功，共导入" + dtoList.size() + "条数据");
        } catch (Exception e) {
            return Result.error("导入失败: " + e.getMessage());
        }
    }
}
