import { useState, useEffect, useContext } from 'react';
import { getAccounts, createAccount, updateAccount, deleteAccount } from '../api/accountApi';
import { ApiContext } from '../context/ApiContext';
import './Accounts.css';

function Accounts() {
  const { addLog } = useContext(ApiContext);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    accountNumber: '',
    accountType: 'SAVINGS',
    balance: '',
    customerId: 2002,
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const data = await getAccounts();
      setAccounts(data);
      addLog('account', 'GET', '/api/accounts', 200, new Date());
    } catch (err) {
      setError(err.message);
      addLog('account', 'GET', '/api/accounts', 500, new Date());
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
      if (editingId) {
        await updateAccount(editingId, formData);
        addLog('account', 'PUT', `/api/accounts/${editingId}`, 200, new Date());
      } else {
        await createAccount(formData);
        addLog('account', 'POST', '/api/accounts', 201, new Date());
      }
      setFormData({
        accountNumber: '',
        accountType: 'SAVINGS',
        balance: '',
        customerId: 2002,
      });
      setEditingId(null);
      fetchAccounts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (account) => {
    setFormData({
      accountNumber: account.accountNumber,
      accountType: account.accountType,
      balance: account.balance,
      customerId: 2002,
    });
    setEditingId(account.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this account?')) {
      try {
        await deleteAccount(id);
        addLog('account', 'DELETE', `/api/accounts/${id}`, 200, new Date());
        fetchAccounts();
      } catch (err) {
        setError(err.message);
      }
    }
  };

  const handleCancel = () => {
    setFormData({
      accountNumber: '',
      accountType: 'SAVINGS',
      balance: '',
      customerId: 2002,
    });
    setEditingId(null);
  };

  return (
    <div className="accounts">
      <h1>Account Management</h1>

      {error && <div className="error-message">{error}</div>}

      <div className="accounts-container">
        <div className="form-section">
          <h2>{editingId ? 'Edit Account' : 'Create New Account'}</h2>
          <form onSubmit={handleSubmit} className="account-form">
            <div className="form-group">
              <label>Account Number</label>
              <input
                type="text"
                name="accountNumber"
                value={formData.accountNumber}
                onChange={handleInputChange}
                required
                placeholder="e.g., ACC123456"
              />
            </div>
            <div className="form-group">
              <label>Account Type</label>
              <select
                name="accountType"
                value={formData.accountType}
                onChange={handleInputChange}
              >
                <option>SAVINGS</option>
                <option>CHECKING</option>
                <option>BUSINESS</option>
              </select>
            </div>
            <div className="form-group">
              <label>Balance</label>
              <input
                type="number"
                name="balance"
                value={formData.balance}
                onChange={handleInputChange}
                required
                placeholder="0.00"
                step="0.01"
              />
            </div>
            <div className="form-buttons">
              <button type="submit" className="btn-primary">
                {editingId ? 'Update Account' : 'Create Account'}
              </button>
              {editingId && (
                <button type="button" className="btn-secondary" onClick={handleCancel}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="list-section">
          <h2>Accounts List</h2>
          {loading ? (
            <p>Loading accounts...</p>
          ) : accounts.length === 0 ? (
            <p>No accounts found</p>
          ) : (
            <div className="accounts-list">
              {accounts.map((account) => (
                <div key={account.id} className="account-item">
                  <div className="account-info">
                    <div className="account-number">{account.accountNumber}</div>
                    <div className="account-details">
                      <span className="account-type">{account.accountType}</span>
                      <span className="account-balance">${account.balance.toFixed(2)}</span>
                    </div>
                  </div>
                  
                  <div className="account-actions">
                    <button
                      className="btn-edit"
                      onClick={() => handleEdit(account)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(account.id)}
                    >
                      Delete
                    </button>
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

export default Accounts;
