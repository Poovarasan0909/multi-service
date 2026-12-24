const TRANSACTION_API_URL =  `${import.meta.env.VITE_API_BASE_URL}/api/transactions`;

export async function getTransactionsByAccountId(accountId) {
  try {
    const response = await fetch(`${TRANSACTION_API_URL}/account/${accountId}`);
    if (!response.ok) {
      throw new Error(`Could not load transactions (HTTP ${response.status}).`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching account transactions:', error);
    throw error;
  }
}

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

export async function updateTransaction(id, transactionData) {
  try {
    const response = await fetch(`${TRANSACTION_API_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(transactionData),
    });
    if (!response.ok) {
      throw new Error(`Could not update transaction (HTTP ${response.status}).`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error updating transaction:', error);
    throw error;
  }
}

export async function deleteTransaction(id) {
  try {
    const response = await fetch(`${TRANSACTION_API_URL}/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error(`Could not delete transaction (HTTP ${response.status}).`);
    }
    return true;
  } catch (error) {
    console.error('Error deleting transaction:', error);
    throw error;
  }
}
