const TRANSACTION_API_URL = 'http://localhost:8086/api/transactions';

export async function getTransactions() {
  try {
    const response = await fetch(TRANSACTION_API_URL);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching transactions:', error);
    throw error;
  }
}

export async function getTransactionById(id) {
  try {
    const response = await fetch(`${TRANSACTION_API_URL}/${id}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching transaction:', error);
    throw error;
  }
}

export async function createTransaction(transactionData) {
  try {
    const response = await fetch(TRANSACTION_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(transactionData),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error creating transaction:', error);
    throw error;
  }
}
