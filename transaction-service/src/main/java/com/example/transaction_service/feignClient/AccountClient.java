package com.example.transaction_service.feignClient;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.example.transaction_service.feignClient.fallbacks.AccountClientFallback;


@FeignClient(
        name = "account-service",
        url = "${services.account.url}",
        fallback = AccountClientFallback.class)
public interface AccountClient {
    
    @GetMapping("/api/accounts/{id}") 
    AccountResponse getAccountById(@PathVariable("id") Long id);
}


