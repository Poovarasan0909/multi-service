package com.example.transaction_service.dto;

import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionRequestDto {

    private String transactionReference;
    private Long accountId;
    private BigDecimal amount;
    private String transactionType;
    private String status;
    private String description;
}