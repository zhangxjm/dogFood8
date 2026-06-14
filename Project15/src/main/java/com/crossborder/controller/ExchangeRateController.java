package com.crossborder.controller;

import com.crossborder.dto.ExchangeRateDTO;
import com.crossborder.entity.ExchangeRate;
import com.crossborder.service.ExchangeRateService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/exchange-rate")
@RequiredArgsConstructor
public class ExchangeRateController {

    private final ExchangeRateService exchangeRateService;

    @GetMapping("/list")
    public ResponseEntity<List<ExchangeRate>> listRates() {
        return ResponseEntity.ok(exchangeRateService.getAllRates());
    }

    @GetMapping("/convert")
    public ResponseEntity<ExchangeRateDTO> convert(
            @RequestParam String base,
            @RequestParam String target,
            @RequestParam Double amount) {
        ExchangeRate rate = exchangeRateService.convert(base, target, amount);
        ExchangeRateDTO dto = new ExchangeRateDTO();
        dto.setBaseCurrency(rate.getBaseCurrency());
        dto.setTargetCurrency(rate.getTargetCurrency());
        dto.setRate(rate.getRate());
        dto.setAmount(amount);
        dto.setConvertedAmount(Math.round(amount * rate.getRate() * 100.0) / 100.0);
        dto.setEffectiveTime(rate.getEffectiveTime());
        return ResponseEntity.ok(dto);
    }

    @PostMapping("/refresh")
    public ResponseEntity<Map<String, String>> refreshRates(@RequestParam(defaultValue = "USD") String base) {
        exchangeRateService.refreshRates(base);
        return ResponseEntity.ok(Map.of("status", "SUCCESS", "message", "Rates refreshed for " + base));
    }
}
