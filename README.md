Here's a README template for your multi-service project with frontend. Copy and paste this:

## Microservices Project
Learning Purpose

## Prerequisites
Make sure these are installed before you begin:

- Java 17
- Node.js (v14 or higher) & npm
- PostgreSQL (running on localhost:5432)

Also create the two databases in PostgreSQL:
```
CREATE DATABASE acct_db;
CREATE DATABASE trans_db;
```

## Installation

Clone the repository:
```bash
git clone <repository-url>
cd multi-service
```
Install for all services:

```
# Account Service
cd account_service
./mvnw clean install

# Transaction Service
cd transaction_service
./mvnw clean install

# Frontend
cd silly_bank
npm install
```

Running the Services
Open three separate terminals:
```
# Terminal 1 — Account Service (http://localhost:8085)
cd account_service
./mvnw spring-boot:run

# Terminal 2 — Transaction Service (http://localhost:8086)
cd transaction_service
./mvnw spring-boot:run

# Terminal 3 — Frontend (http://localhost:5173)
cd silly_bank
npm run dev
```







