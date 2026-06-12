package com.scf.asset.config;

import com.scf.asset.entity.AssetRight;
import com.scf.asset.entity.AuditLog;
import com.scf.asset.entity.FinancingRecord;
import com.scf.asset.entity.PledgeRecord;
import com.scf.asset.repository.AssetRightRepository;
import com.scf.asset.repository.AuditLogRepository;
import com.scf.asset.repository.FinancingRecordRepository;
import com.scf.asset.repository.PledgeRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private AssetRightRepository assetRightRepository;

    @Autowired
    private PledgeRecordRepository pledgeRecordRepository;

    @Autowired
    private FinancingRecordRepository financingRecordRepository;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Override
    public void run(String... args) {
        if (assetRightRepository.count() > 0) {
            return;
        }

        AssetRight ar1 = new AssetRight();
        ar1.setRightNo("AR-2024-001");
        ar1.setReceivableId(1L);
        ar1.setEnterpriseId(1L);
        ar1.setEnterpriseName("华为技术有限公司");
        ar1.setDebtorName("深圳芯海科技有限公司");
        ar1.setAmount(new BigDecimal("1500000"));
        ar1.setRightType("RECEIVABLE");
        ar1.setStatus("CONFIRMED");
        ar1.setConfirmationDate(LocalDate.of(2024, 6, 15));
        ar1.setDescription("应收账款确权");
        assetRightRepository.save(ar1);

        AssetRight ar2 = new AssetRight();
        ar2.setRightNo("AR-2024-002");
        ar2.setReceivableId(2L);
        ar2.setEnterpriseId(1L);
        ar2.setEnterpriseName("华为技术有限公司");
        ar2.setDebtorName("上海微电子分销有限公司");
        ar2.setAmount(new BigDecimal("2800000"));
        ar2.setRightType("RECEIVABLE");
        ar2.setStatus("CONFIRMED");
        ar2.setConfirmationDate(LocalDate.of(2024, 7, 20));
        ar2.setDescription("应收账款确权");
        assetRightRepository.save(ar2);

        AssetRight ar3 = new AssetRight();
        ar3.setRightNo("AR-2024-003");
        ar3.setReceivableId(3L);
        ar3.setEnterpriseId(2L);
        ar3.setEnterpriseName("中兴通讯股份有限公司");
        ar3.setDebtorName("深圳芯海科技有限公司");
        ar3.setAmount(new BigDecimal("950000"));
        ar3.setRightType("RECEIVABLE");
        ar3.setStatus("CONFIRMED");
        ar3.setConfirmationDate(LocalDate.of(2024, 8, 10));
        ar3.setDescription("应收账款确权");
        assetRightRepository.save(ar3);

        AssetRight ar4 = new AssetRight();
        ar4.setRightNo("AR-2024-004");
        ar4.setReceivableId(4L);
        ar4.setEnterpriseId(1L);
        ar4.setEnterpriseName("华为技术有限公司");
        ar4.setDebtorName("上海微电子分销有限公司");
        ar4.setAmount(new BigDecimal("5000000"));
        ar4.setRightType("PLEDGE");
        ar4.setStatus("PLEDGED");
        ar4.setConfirmationDate(LocalDate.of(2024, 9, 1));
        ar4.setPledgeDate(LocalDate.of(2024, 9, 15));
        ar4.setDescription("质押应收账款");
        assetRightRepository.save(ar4);

        AssetRight ar5 = new AssetRight();
        ar5.setRightNo("AR-2024-005");
        ar5.setReceivableId(5L);
        ar5.setEnterpriseId(2L);
        ar5.setEnterpriseName("中兴通讯股份有限公司");
        ar5.setDebtorName("上海微电子分销有限公司");
        ar5.setAmount(new BigDecimal("3200000"));
        ar5.setRightType("FINANCING");
        ar5.setStatus("FINANCING");
        ar5.setConfirmationDate(LocalDate.of(2024, 10, 5));
        ar5.setPledgeDate(LocalDate.of(2024, 10, 20));
        ar5.setFinancingDate(LocalDate.of(2024, 11, 1));
        ar5.setDescription("融资中应收账款");
        assetRightRepository.save(ar5);

        PledgeRecord pr1 = new PledgeRecord();
        pr1.setPledgeNo("PLG-2024-001");
        pr1.setAssetRightId(ar4.getId());
        pr1.setPledgorName("华为技术有限公司");
        pr1.setPledgeeName("中国银行深圳分行");
        pr1.setPledgeAmount(new BigDecimal("5000000"));
        pr1.setPledgeStatus("ACTIVE");
        pr1.setPledgeContractNo("PLEDGE-CONTRACT-2024-001");
        pr1.setPledgeDate(LocalDate.of(2024, 9, 15));
        pledgeRecordRepository.save(pr1);

        PledgeRecord pr2 = new PledgeRecord();
        pr2.setPledgeNo("PLG-2024-002");
        pr2.setAssetRightId(ar5.getId());
        pr2.setPledgorName("中兴通讯股份有限公司");
        pr2.setPledgeeName("招商银行深圳分行");
        pr2.setPledgeAmount(new BigDecimal("3200000"));
        pr2.setPledgeStatus("ACTIVE");
        pr2.setPledgeContractNo("PLEDGE-CONTRACT-2024-002");
        pr2.setPledgeDate(LocalDate.of(2024, 10, 20));
        pledgeRecordRepository.save(pr2);

        FinancingRecord fr1 = new FinancingRecord();
        fr1.setFinancingNo("FNC-2024-001");
        fr1.setAssetRightId(ar5.getId());
        fr1.setPledgeId(pr2.getId());
        fr1.setApplicantId(2L);
        fr1.setApplicantName("中兴通讯股份有限公司");
        fr1.setFinancingAmount(new BigDecimal("2560000"));
        fr1.setFinancingRate(new BigDecimal("4.5"));
        fr1.setFinancingPeriod(180);
        fr1.setFinancingStatus("DISBURSED");
        fr1.setDisburseDate(LocalDate.of(2024, 11, 1));
        fr1.setDueDate(LocalDate.of(2025, 4, 30));
        fr1.setRepaymentAmount(new BigDecimal("2616712.33"));
        financingRecordRepository.save(fr1);

        FinancingRecord fr2 = new FinancingRecord();
        fr2.setFinancingNo("FNC-2024-002");
        fr2.setAssetRightId(ar4.getId());
        fr2.setPledgeId(pr1.getId());
        fr2.setApplicantId(1L);
        fr2.setApplicantName("华为技术有限公司");
        fr2.setFinancingAmount(new BigDecimal("4000000"));
        fr2.setFinancingRate(new BigDecimal("3.8"));
        fr2.setFinancingPeriod(90);
        fr2.setFinancingStatus("REPAYING");
        fr2.setDisburseDate(LocalDate.of(2024, 12, 1));
        fr2.setDueDate(LocalDate.of(2025, 3, 1));
        fr2.setRepaymentAmount(new BigDecimal("4037424.66"));
        financingRecordRepository.save(fr2);

        AuditLog al1 = new AuditLog();
        al1.setOperationType("CONFIRM");
        al1.setOperationModule("ASSET_RIGHT");
        al1.setOperatorId(1L);
        al1.setOperatorName("系统管理员");
        al1.setTargetId(ar1.getId());
        al1.setDetail("{\"rightNo\":\"AR-2024-001\",\"action\":\"确认应收账款\"}");
        auditLogRepository.save(al1);

        AuditLog al2 = new AuditLog();
        al2.setOperationType("CONFIRM");
        al2.setOperationModule("ASSET_RIGHT");
        al2.setOperatorId(1L);
        al2.setOperatorName("系统管理员");
        al2.setTargetId(ar2.getId());
        al2.setDetail("{\"rightNo\":\"AR-2024-002\",\"action\":\"确认应收账款\"}");
        auditLogRepository.save(al2);

        AuditLog al3 = new AuditLog();
        al3.setOperationType("PLEDGE");
        al3.setOperationModule("ASSET_RIGHT");
        al3.setOperatorId(1L);
        al3.setOperatorName("系统管理员");
        al3.setTargetId(ar4.getId());
        al3.setDetail("{\"rightNo\":\"AR-2024-004\",\"action\":\"质押应收账款\"}");
        auditLogRepository.save(al3);

        AuditLog al4 = new AuditLog();
        al4.setOperationType("FINANCING");
        al4.setOperationModule("FINANCING_RECORD");
        al4.setOperatorId(2L);
        al4.setOperatorName("信贷经理");
        al4.setTargetId(fr1.getId());
        al4.setDetail("{\"financingNo\":\"FNC-2024-001\",\"action\":\"融资放款\"}");
        auditLogRepository.save(al4);

        AuditLog al5 = new AuditLog();
        al5.setOperationType("REPAY");
        al5.setOperationModule("FINANCING_RECORD");
        al5.setOperatorId(1L);
        al5.setOperatorName("系统管理员");
        al5.setTargetId(fr2.getId());
        al5.setDetail("{\"financingNo\":\"FNC-2024-002\",\"action\":\"部分还款\"}");
        auditLogRepository.save(al5);
    }
}
