package com.example.account_service.service;


import java.util.List;

import com.example.account_service.dto.AccountRequestDto;
import com.example.account_service.dto.AccountResponseDto;


public interface AccountService {
    
    List<AccountResponseDto> getAllAccounts();
    AccountResponseDto createAccount(AccountRequestDto request);
    AccountResponseDto getAccountById(Long id);
    AccountResponseDto getAccountByNumber(String accountNumber);
    List<AccountResponseDto> getAccountsByCustomerId(Long customerId);
    AccountResponseDto updateStatus(Long id, String status);
}
