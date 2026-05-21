import { useState, useEffect, useContext } from 'react';
import { getTransactions, createTransaction } from '../api/transactionApi';
import { ApiContext } from '../context/ApiContext';
import './Transactions.css';

function Transactions() {
  const { addLog } = useContext(ApiContext);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    accountId: '',
    amount: '',
    transactionType: 'TRANSFER',
    description: '',
    status: 'PENDING',
    transactionReference: new Date().getTime().toString(),
  });

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const data = await getTransactions();
      setTransactions(data);
      addLog('transaction', 'GET', '/api/transactions', 200, new Date());
    } catch (err) {
      setError(err.message);
      addLog('transaction', 'GET', '/api/transactions', 500, new Date());
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createTransaction(formData);
      addLog('transaction', 'POST', '/api/transactions', 201, new Date());
      setFormData({
        accountId: '',
        amount: '',
        transactionType: 'TRANSFER',
        description: '',
        status: 'PENDING',
        transactionReference: new Date().getTime().toString(),
      });
      fetchTransactions();
    } catch (err) {
      setError(err.message);
    }
  };

  const getTransactionIcon = (type) => {
    const icons = {
      TRANSFER: '💸',
      DEPOSIT: '💰',
      WITHDRAWAL: '🏧',
    };
    return icons[type] || '📋';
  };

  return (
    <div className="transactions">
      <h1>Transaction Management</h1>

      {error && <div className="error-message">{error}</div>}

      <div className="transactions-container">
        <div className="form-section">
          <h2>Create New Transaction</h2>
          <form onSubmit={handleSubmit} className="transaction-form">
            <div className="form-group">
              <label>Account ID</label>
              <input
                type="text"
                name="accountId"
                value={formData.accountId}
                onChange={handleInputChange}
                required
                placeholder="e.g., 1"
              />
            </div>
            <div className="form-group">
              <label>Amount</label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleInputChange}
                required
                placeholder="0.00"
                step="0.01"
              />
            </div>
            <div className="form-group">
              <label>Transaction Type</label>
              <select
                name="transactionType"
                value={formData.transactionType}
                onChange={handleInputChange}
              >
                <option>TRANSFER</option>
                <option>DEPOSIT</option>
                <option>WITHDRAWAL</option>
              </select>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Transaction description..."
                rows="3"
              />
            </div>
            <button type="submit" className="btn-primary">
              Create Transaction
            </button>
          </form>
        </div>

        <div className="list-section">
          <h2>Transaction History</h2>
          {loading ? (
            <p>Loading transactions...</p>
          ) : transactions.length === 0 ? (
            <p>No transactions found</p>
          ) : (
            <div className="transactions-list">
              {transactions.map((transaction) => (
                <div key={transaction.id} className="transaction-item">
                  <div className="transaction-icon">
                    {getTransactionIcon(transaction.type)}
                  </div>
                  <div className="transaction-info">
                    <div className="transaction-type">{transaction.type}</div>
                    <div className="transaction-description">
                      {transaction.description || 'No description'}
                    </div>
                    <div className="transaction-timestamp">
                      {new Date(transaction.timestamp).toLocaleString()}
                    </div>
                  </div>
                  <div className="transaction-amount">
                    <span className={`amount ${transaction?.transactionType?.toLowerCase()}`}>
                      {transaction.transactionType === 'WITHDRAWAL' || transaction.transactionType === 'TRANSFER'
                        ? '-'
                        : '+'}
                      ${transaction.amount.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Transactions;
