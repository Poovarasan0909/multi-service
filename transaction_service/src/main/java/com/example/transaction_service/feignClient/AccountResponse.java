package com.example.transaction_service.feignClient;

import java.math.BigDecimal;

public record AccountResponse(Long id, String accountNumber, String ownerName, BigDecimal balance) {
    
}
