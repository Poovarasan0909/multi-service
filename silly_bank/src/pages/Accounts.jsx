import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  createAccount,
  deleteAccount,
  getAccountsByCustomerId,
  updateAccount,
} from '../api/accountApi';
import { ApiContext } from '../context/ApiContext';
import { DEMO_CUSTOMER_ID, formatCurrency } from '../utils/banking';
import './Accounts.css';

const EMPTY_FORM = {
  accountNumber: '',
  accountType: 'SAVINGS',
  balance: '',
  status: 'ACTIVE',
};

function Accounts() {
  const { addLog } = useContext(ApiContext);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);

  useEffect(() => {
    let active = true;

    getAccountsByCustomerId(DEMO_CUSTOMER_ID)
      .then((data) => {
        if (!active) return;
        setAccounts(data);
        setError('');
        addLog('account', 'GET', `/api/accounts/customer/${DEMO_CUSTOMER_ID}`, 200, new Date());
      })
      .catch((loadError) => {
        if (!active) return;
        setError(loadError.message || 'Could not load accounts.');
        addLog('account', 'GET', `/api/accounts/customer/${DEMO_CUSTOMER_ID}`, 500, new Date());
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [addLog, reloadKey]);

  const totalBalance = accounts.reduce((total, account) => total + Number(account.balance || 0), 0);

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setEditingId(null);
    setFormOpen(false);
  };

  const startCreate = () => {
    setError('');
    setSuccess('');
    setFormData(EMPTY_FORM);
    setEditingId(null);
    setFormOpen(true);
  };

  const startEdit = (account) => {
    setError('');
    setSuccess('');
    setFormData({
      accountNumber: account.accountNumber || '',
      accountType: account.accountType || 'SAVINGS',
      balance: String(account.balance ?? ''),
      status: account.status || 'ACTIVE',
    });
    setEditingId(account.id);
    setFormOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const accountData = {
      ...formData,
      customerId: DEMO_CUSTOMER_ID,
      balance: Number(formData.balance),
    };

    try {
      setSaving(true);
      setError('');
      setSuccess('');
      if (editingId) {
        await updateAccount(editingId, accountData);
        addLog('account', 'PUT', `/api/accounts/${editingId}`, 200, new Date());
        setSuccess('Account updated.');
      } else {
        await createAccount(accountData);
        addLog('account', 'POST', '/api/accounts', 201, new Date());
        setSuccess('Account created.');
      }
      resetForm();
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (saveError) {
      setError(saveError.message || 'Could not save this account.');
      addLog('account', editingId ? 'PUT' : 'POST', editingId ? `/api/accounts/${editingId}` : '/api/accounts', 500, new Date());
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (account) => {
    const label = account.accountNumber || `account ${account.id}`;
    if (!window.confirm(`Delete ${label}? This action cannot be undone.`)) return;

    try {
      await deleteAccount(account.id);
      addLog('account', 'DELETE', `/api/accounts/${account.id}`, 204, new Date());
      setSuccess(`${label} deleted.`);
      setError('');
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (deleteError) {
      setError(deleteError.message || 'Could not delete this account.');
      setSuccess('');
      addLog('account', 'DELETE', `/api/accounts/${account.id}`, 500, new Date());
    }
  };

  return (
    <div className="accounts-page">
      <header className="page-heading accounts-heading">
        <div>
          <span className="eyebrow">YOUR BANKING</span>
          <h1>Accounts</h1>
          <p>Create, update, and remove accounts linked to the demo customer.</p>
        </div>
        <div className="accounts-heading-actions">
          <button
            className="button button-secondary"
            onClick={() => {
              setLoading(true);
              setReloadKey((key) => key + 1);
            }}
            type="button"
          >
            Refresh
          </button>
          <button className="button button-primary" onClick={startCreate} type="button">
            <span aria-hidden="true">+</span> Add account
          </button>
        </div>
      </header>

      <div className="account-summary surface-card">
        <div>
          <span className="account-summary-label">Customer ID</span>
          <strong>{DEMO_CUSTOMER_ID}</strong>
        </div>
        <span className="summary-divider" aria-hidden="true" />
        <div>
          <span className="account-summary-label">Number of accounts</span>
          <strong>{loading ? '—' : accounts.length}</strong>
        </div>
        <span className="summary-divider" aria-hidden="true" />
        <div>
          <span className="account-summary-label">Combined balance</span>
          <strong>{loading ? '—' : formatCurrency(totalBalance)}</strong>
        </div>
      </div>

      <div className="account-api-note" role="note">
        Create uses the current account API. Edit and delete call <code>PUT /api/accounts/:id</code> and <code>DELETE /api/accounts/:id</code>; those routes must be implemented in the account service.
      </div>

      {error && <div className="error-message" role="alert">{error}</div>}
      {success && <div className="success-message" role="status">{success}</div>}

      {formOpen && (
        <section className="surface-card account-form-card">
          <div className="section-header">
            <div>
              <h2 className="section-title">{editingId ? 'Edit account' : 'Create account'}</h2>
              <p className="section-description">For demo customer {DEMO_CUSTOMER_ID}</p>
            </div>
            <button className="icon-button" onClick={resetForm} type="button" aria-label="Close account form">×</button>
          </div>
          <form className="account-form" onSubmit={handleSubmit}>
            <label>
              Account number
              <input
                autoComplete="off"
                maxLength="40"
                onChange={(event) => setFormData((previous) => ({ ...previous, accountNumber: event.target.value }))}
                required
                value={formData.accountNumber}
              />
            </label>
            <label>
              Account type
              <select
                onChange={(event) => setFormData((previous) => ({ ...previous, accountType: event.target.value }))}
                value={formData.accountType}
              >
                <option value="SAVINGS">Savings</option>
                <option value="CHECKING">Checking</option>
                <option value="BUSINESS">Business</option>
              </select>
            </label>
            <label>
              Balance
              <input
                min="0"
                onChange={(event) => setFormData((previous) => ({ ...previous, balance: event.target.value }))}
                required
                step="0.01"
                type="number"
                value={formData.balance}
              />
            </label>
            <label>
              Status
              <select
                onChange={(event) => setFormData((previous) => ({ ...previous, status: event.target.value }))}
                value={formData.status}
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="CLOSED">Closed</option>
              </select>
            </label>
            <div className="account-form-actions">
              <button className="button button-secondary" onClick={resetForm} type="button">Cancel</button>
              <button className="button button-primary" disabled={saving} type="submit">
                {saving ? 'Saving…' : editingId ? 'Save changes' : 'Create account'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="surface-card account-list-card">
        <div className="section-header">
          <div>
            <h2 className="section-title">Your accounts</h2>
            <p className="section-description">Accounts linked to demo customer {DEMO_CUSTOMER_ID}</p>
          </div>
          <span className="count-pill">{loading ? '…' : `${accounts.length} total`}</span>
        </div>

        {loading ? (
          <div className="loading-state">Loading your accounts…</div>
        ) : accounts.length === 0 && !error ? (
          <div className="empty-state">
            <strong>No accounts found</strong>
            <p>Create one to start exploring account and transaction flows.</p>
            <button className="button button-primary" onClick={startCreate} type="button">Add account</button>
          </div>
        ) : (
          <div className="account-list">
            {accounts.map((account) => (
              <article className="account-row" key={account.id}>
                <span className="account-symbol" aria-hidden="true">▤</span>
                <div className="account-main">
                  <strong>{account.accountType || 'Bank'} account</strong>
                  <span>{account.accountNumber || 'Account number unavailable'}</span>
                </div>
                <div className="account-id">
                  <span>Account ID</span>
                  <strong>{account.id}</strong>
                </div>
                <div className="account-status">
                  <span className={`status-dot ${account.status === 'ACTIVE' ? 'status-active' : ''}`} />
                  {account.status || 'Status unknown'}
                </div>
                <div className="account-balance">
                  <span>Balance</span>
                  <strong>{formatCurrency(account.balance)}</strong>
                </div>
                <div className="account-actions">
                  <button className="row-action" onClick={() => startEdit(account)} type="button">Edit</button>
                  <button className="row-action row-action-danger" onClick={() => handleDelete(account)} type="button">Delete</button>
                  <Link
                    aria-label={`View transactions for account ${account.accountNumber || account.id}`}
                    className="account-row-link"
                    to={`/transactions?account=${account.id}`}
                  >
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="account-help">
        Need to explore activity? <Link to="/transactions">View transactions</Link> for an account.
      </p>
    </div>
  );
}

export default Accounts;
