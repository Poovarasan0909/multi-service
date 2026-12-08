package com.example.transaction_service.service;

import com.example.transaction_service.dto.TransactionRequestDto;
import com.example.transaction_service.dto.TransactionResponseDto;
import com.example.transaction_service.entity.Transaction;
import com.example.transaction_service.exception.TransactionNotFoundException;
import com.example.transaction_service.feignClient.AccountClient;
import com.example.transaction_service.feignClient.AccountResponse;
import com.example.transaction_service.repository.TransactionRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TransactionServiceImpl implements TransactionService {

    @Autowired
    private TransactionRepository transactionRepository;

    private final AccountClient accountClient;

    @Override
    public TransactionResponseDto createTransaction(TransactionRequestDto requestDto) {
        Transaction transaction = Transaction.builder()
                .transactionReference(requestDto.getTransactionReference())
                .accountId(requestDto.getAccountId())
                .amount(requestDto.getAmount())
                .transactionType(requestDto.getTransactionType())
                .status(requestDto.getStatus())
                .description(requestDto.getDescription())
                .build();

         AccountResponse account = accountClient.getAccountById(requestDto.getAccountId());
         System.out.println("Account details: " + account);
        if (account.balance().compareTo(requestDto.getAmount()) < 0) {
           throw new IllegalArgumentException("Insufficient funds");
        }
        Transaction savedTransaction = transactionRepository.save(transaction);
        return mapToResponseDto(savedTransaction);
    }

    @Override
    public TransactionResponseDto getTransactionById(Long id) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new TransactionNotFoundException("Transaction not found with id: " + id));
        return mapToResponseDto(transaction);
    }

    @Override
    public List<TransactionResponseDto> getAllTransactions() {
        List<Transaction> transactions = transactionRepository.findAll();
        return transactions.stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    public TransactionResponseDto updateTransaction(Long id, TransactionRequestDto requestDto) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new TransactionNotFoundException("Transaction not found with id: " + id));

        transaction.setTransactionReference(requestDto.getTransactionReference());
        transaction.setAccountId(requestDto.getAccountId());
        transaction.setAmount(requestDto.getAmount());
        transaction.setTransactionType(requestDto.getTransactionType());
        transaction.setStatus(requestDto.getStatus());
        transaction.setDescription(requestDto.getDescription());

        Transaction updatedTransaction = transactionRepository.save(transaction);
        return mapToResponseDto(updatedTransaction);
    }

    @Override
    public void deleteTransaction(Long id) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new TransactionNotFoundException("Transaction not found with id: " + id));
        transactionRepository.delete(transaction);
    }

    @Override
    public List<TransactionResponseDto> getTransactionsByAccountId(Long accountId) {
        List<Transaction> transactions = transactionRepository.findByAccountId(accountId);
        return transactions.stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    private TransactionResponseDto mapToResponseDto(Transaction transaction) {
        return TransactionResponseDto.builder()
                .id(transaction.getId())
                .transactionReference(transaction.getTransactionReference())
                .accountId(transaction.getAccountId())
                .amount(transaction.getAmount())
                .transactionType(transaction.getTransactionType())
                .status(transaction.getStatus())
                .description(transaction.getDescription())
                .createdAt(transaction.getCreatedAt())
                .build();
    }


}
