package com.example.account_service.dto;

import java.math.BigDecimal;

// import jakarta.validation.constraints.*;
import lombok.*;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class AccountRequestDto {
    
    // @NotNull(message = "Customer ID is required")
    private Long customerId;

    // @NotBlank(message = "Account type is required")
    private String accountType; 

    // @DecimalMin(value = "0.0", message = "Balance cannot be negative")
    private BigDecimal initialBalance;

    private String status;

    private String accountNumber;
}
