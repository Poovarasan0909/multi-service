package com.example.account_service.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.account_service.entity.Account;

@Repository
public interface AccountRepository extends JpaRepository<Account, Long> {
    // Custom query methods can be defined here if needed
    Optional<Account> findByAccountNumber(String accountNumber);
 
    List<Account> findByCustomerId(Long customerId);

    boolean existsByAccountNumber(String accountNumber);
} 