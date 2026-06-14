package com.crossborder.service;

import com.crossborder.entity.ExchangeRate;
import com.crossborder.repository.ExchangeRateRepository;
import com.crossborder.service.AuditService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExchangeRateService {

    private final ExchangeRateRepository exchangeRateRepository;
    private final AuditService auditService;

    @Value("${exchange-rate.api-url}")
    private String apiUrl;

    @Value("${exchange-rate.fallback-url}")
    private String fallbackUrl;

    private final OkHttpClient httpClient = new OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(10, TimeUnit.SECONDS)
        .build();

    private final ObjectMapper objectMapper = new ObjectMapper();

    public Double getRate(String baseCurrency, String targetCurrency) {
        if (baseCurrency.equals(targetCurrency)) return 1.0;

        Optional<ExchangeRate> cached = exchangeRateRepository
            .findByBaseCurrencyAndTargetCurrency(baseCurrency, targetCurrency);
        if (cached.isPresent()) {
            return cached.get().getRate();
        }

        Optional<ExchangeRate> reverse = exchangeRateRepository
            .findByBaseCurrencyAndTargetCurrency(targetCurrency, baseCurrency);
        if (reverse.isPresent()) {
            return 1.0 / reverse.get().getRate();
        }

        refreshRates(baseCurrency);
        return exchangeRateRepository
            .findByBaseCurrencyAndTargetCurrency(baseCurrency, targetCurrency)
            .map(ExchangeRate::getRate)
            .orElseThrow(() -> new RuntimeException("Rate not found: " + baseCurrency + "->" + targetCurrency));
    }

    public ExchangeRate convert(String baseCurrency, String targetCurrency, Double amount) {
        Double rate = getRate(baseCurrency, targetCurrency);
        Double converted = amount * rate;

        ExchangeRate result = new ExchangeRate();
        result.setBaseCurrency(baseCurrency);
        result.setTargetCurrency(targetCurrency);
        result.setRate(rate);
        result.setSource("CALCULATED");
        result.setEffectiveTime(LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        return result;
    }

    public List<ExchangeRate> getAllRates() {
        return exchangeRateRepository.findAll();
    }

    public void refreshRates(String baseCurrency) {
        try {
            fetchAndSaveRates(apiUrl + baseCurrency);
        } catch (Exception e) {
            log.warn("Primary rate API failed, trying fallback: {}", e.getMessage());
            try {
                fetchAndSaveRates(fallbackUrl + baseCurrency);
            } catch (Exception ex) {
                log.error("Both rate APIs failed: {}", ex.getMessage());
            }
        }
        auditService.log("SYSTEM", "REFRESH_RATES", "ExchangeRate", baseCurrency, "Refreshed exchange rates for " + baseCurrency);
    }

    private void fetchAndSaveRates(String url) throws Exception {
        Request request = new Request.Builder().url(url).get().build();
        try (Response response = httpClient.newCall(request).execute()) {
            if (!response.isSuccessful() || response.body() == null) {
                throw new RuntimeException("API call failed: " + response.code());
            }
            String body = response.body().string();
            JsonNode root = objectMapper.readTree(body);
            JsonNode ratesNode = root.get("rates");
            String base = root.get("base_code").asText();

            Iterator<Map.Entry<String, JsonNode>> fields = ratesNode.fields();
            while (fields.hasNext()) {
                Map.Entry<String, JsonNode> entry = fields.next();
                String target = entry.getKey();
                Double rate = entry.getValue().asDouble();

                ExchangeRate er = exchangeRateRepository
                    .findByBaseCurrencyAndTargetCurrency(base, target)
                    .orElse(new ExchangeRate());
                er.setBaseCurrency(base);
                er.setTargetCurrency(target);
                er.setRate(rate);
                er.setSource("API");
                er.setEffectiveTime(LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
                exchangeRateRepository.save(er);
            }
            log.info("Refreshed rates for {} currencies from API", ratesNode.size());
        }
    }
}
