package com.crossborder.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class PaymentRequest {
    @NotBlank(message = "Sender account is required")
    private String senderAccount;
    @NotBlank(message = "Receiver account is required")
    private String receiverAccount;
    private String senderName;
    private String receiverName;
    private String senderCountry;
    private String receiverCountry;
    @NotBlank(message = "Source currency is required")
    private String sourceCurrency;
    @NotBlank(message = "Target currency is required")
    private String targetCurrency;
    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be positive")
    private Double sourceAmount;
    private String paymentChannel = "SWIFT";
    private String description;
}
