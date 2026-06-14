package com.crossborder.service;

import com.crossborder.entity.*;
import com.crossborder.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class SettlementService {

    private final SettlementRecordRepository settlementRecordRepository;
    private final PaymentOrderRepository paymentOrderRepository;
    private final TransactionRecordRepository transactionRecordRepository;
    private final AuditService auditService;

    @Transactional
    public SettlementRecord processSettlement(String orderNo, String operator) {
        PaymentOrder order = paymentOrderRepository.findByOrderNo(orderNo)
            .orElseThrow(() -> new RuntimeException("Payment not found: " + orderNo));

        if (!"COMPLETED".equals(order.getStatus()) && !"PROCESSING".equals(order.getStatus())) {
            throw new RuntimeException("Payment cannot be settled: status=" + order.getStatus());
        }

        String settlementNo = "STL" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"))
            + String.format("%03d", (int)(Math.random() * 1000));

        SettlementRecord record = new SettlementRecord();
        record.setSettlementNo(settlementNo);
        record.setOrderNo(orderNo);
        record.setSettlementType("CROSS_BORDER");
        record.setCurrency(order.getTargetCurrency());
        record.setAmount(order.getTargetAmount());
        record.setStatus("SETTLED");
        record.setChannel(order.getPaymentChannel());
        record.setCounterpartyBank(generateBankName(order.getReceiverCountry()));
        record.setSwiftCode(generateSwiftCode(order.getReceiverCountry()));
        record.setSettlementTime(LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        record.setRemark("Auto settlement for " + orderNo);

        SettlementRecord saved = settlementRecordRepository.save(record);

        TransactionRecord txn = transactionRecordRepository.findByOrderNo(orderNo).stream()
            .findFirst().orElse(null);
        if (txn != null) {
            txn.setSettlementStatus("SETTLED");
            txn.setSettlementDate(LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
            transactionRecordRepository.save(txn);
        }

        order.setStatus("COMPLETED");
        paymentOrderRepository.save(order);

        auditService.log(operator, "PROCESS_SETTLEMENT", "SettlementRecord", settlementNo,
            "Settlement processed: " + settlementNo + " for order: " + orderNo);

        return saved;
    }

    public List<SettlementRecord> listSettlements(String status) {
        if (status != null && !status.isEmpty()) {
            return settlementRecordRepository.findByStatus(status);
        }
        return settlementRecordRepository.findAll();
    }

    private String generateBankName(String country) {
        java.util.Map<String, String> banks = new java.util.HashMap<>();
        banks.put("CN", "Bank of China");
        banks.put("US", "JPMorgan Chase");
        banks.put("GB", "Barclays");
        banks.put("JP", "MUFG Bank");
        banks.put("HK", "HSBC Hong Kong");
        banks.put("SG", "DBS Bank");
        banks.put("AU", "Commonwealth Bank");
        banks.put("CH", "UBS");
        banks.put("KR", "Shinhan Bank");
        banks.put("FR", "BNP Paribas");
        banks.put("DE", "Deutsche Bank");
        return banks.getOrDefault(country, "International Bank");
    }

    private String generateSwiftCode(String country) {
        java.util.Map<String, String> codes = new java.util.HashMap<>();
        codes.put("CN", "BKCHCNBJ");
        codes.put("US", "CHASUS33");
        codes.put("GB", "BARCGB22");
        codes.put("JP", "BOTKJPJT");
        codes.put("HK", "HSBCHKHH");
        codes.put("SG", "DBSSSGSG");
        codes.put("AU", "CTBAAU2S");
        codes.put("CH", "UBSWCHZH");
        codes.put("KR", "SHBKKRSE");
        codes.put("FR", "BNPAFRPP");
        codes.put("DE", "DEUTDEFF");
        return codes.getOrDefault(country, "INTLXXXX");
    }
}
