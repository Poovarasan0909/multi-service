package com.example.transaction_service.feignClient.fallbacks;

import java.math.BigDecimal;

import org.springframework.stereotype.Component;

import com.example.transaction_service.feignClient.AccountClient;
import com.example.transaction_service.feignClient.AccountResponse;

@Component
public class AccountClientFallback implements AccountClient  {
    
     @Override
    public AccountResponse getAccountById(Long id) {
        // Called when account-service is down, slow, or circuit is open
        return new AccountResponse(id, "UNKNOWN", "Service Unavailable", BigDecimal.ZERO);
    }

}
