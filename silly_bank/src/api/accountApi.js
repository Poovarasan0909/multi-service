const ACCOUNT_API_URL = `${import.meta.env.VITE_API_BASE_URL}/api/accounts`;

export async function getAccountsByCustomerId(customerId) {
  try {
    const response = await fetch(`${ACCOUNT_API_URL}/customer/${customerId}`);
    if (!response.ok) {
      throw new Error(`Could not load accounts (HTTP ${response.status}).`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching customer accounts:', error);
    throw error;
  }
}

export async function getAccounts() {
  try {
    const response = await fetch(ACCOUNT_API_URL);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching accounts:', error);
    throw error;
  }
}

export async function getAccountById(id) {
  try {
    const response = await fetch(`${ACCOUNT_API_URL}/${id}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching account:', error);
    throw error;
  }
}

export async function createAccount(accountData) {
  try {
    const response = await fetch(ACCOUNT_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(accountData),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error creating account:', error);
    throw error;
  }
}

export async function updateAccount(id, accountData) {
  try {
    const response = await fetch(`${ACCOUNT_API_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(accountData),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error updating account:', error);
    throw error;
  }
}

export async function deleteAccount(id) {
  try {
    const response = await fetch(`${ACCOUNT_API_URL}/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return true;
  } catch (error) {
    console.error('Error deleting account:', error);
    throw error;
  }
}
