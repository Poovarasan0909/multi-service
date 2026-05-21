package com.example.transaction_service.service;

import com.example.transaction_service.dto.TransactionRequestDto;
import com.example.transaction_service.dto.TransactionResponseDto;
import java.util.List;

public interface TransactionService {

    TransactionResponseDto createTransaction(TransactionRequestDto requestDto);

    TransactionResponseDto getTransactionById(Long id);

    List<TransactionResponseDto> getAllTransactions();

    TransactionResponseDto updateTransaction(Long id, TransactionRequestDto requestDto);

    void deleteTransaction(Long id);

    List<TransactionResponseDto> getTransactionsByAccountId(Long accountId);
}