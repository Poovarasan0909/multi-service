import { useContext, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getAccountsByCustomerId } from '../api/accountApi';
import {
  createTransaction,
  deleteTransaction,
  getTransactionsByAccountId,
  updateTransaction,
} from '../api/transactionApi';
import { ApiContext } from '../context/ApiContext';
import { DEMO_CUSTOMER_ID, formatCurrency, formatDate } from '../utils/banking';
import './Transactions.css';

const EMPTY_FORM = {
  amount: '',
  transactionType: 'TRANSFER',
  status: 'PENDING',
  description: '',
  transactionReference: '',
};

function Transactions() {
  const { addLog } = useContext(ApiContext);
  const [searchParams] = useSearchParams();
  const requestedAccountId = searchParams.get('account');
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState(requestedAccountId || '');
  const [transactions, setTransactions] = useState([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [transactionsLoading, setTransactionsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  useEffect(() => {
    let active = true;

    const loadAccounts = async () => {
      try {
        setAccountsLoading(true);
        const data = await getAccountsByCustomerId(DEMO_CUSTOMER_ID);
        addLog('account', 'GET', `/api/accounts/customer/${DEMO_CUSTOMER_ID}`, 200, new Date());
        if (active) {
          setAccounts(data);
          const requestedExists = data.some((account) => String(account.id) === requestedAccountId);
          setSelectedAccountId(requestedExists ? requestedAccountId : String(data[0]?.id || ''));
        }
      } catch (loadError) {
        if (active) setError(loadError.message || 'Could not load your accounts.');
        addLog('account', 'GET', `/api/accounts/customer/${DEMO_CUSTOMER_ID}`, 500, new Date());
      } finally {
        if (active) setAccountsLoading(false);
      }
    };

    loadAccounts();
    return () => {
      active = false;
    };
  }, [addLog, requestedAccountId]);

  useEffect(() => {
    if (accountsLoading || !selectedAccountId) {
      return undefined;
    }

    let active = true;
    const loadTransactions = async () => {
      try {
        setTransactionsLoading(true);
        setError('');
        const data = await getTransactionsByAccountId(selectedAccountId);
        addLog('transaction', 'GET', `/api/transactions/account/${selectedAccountId}`, 200, new Date());
        if (active) {
          setTransactions(data.sort(
            (left, right) => new Date(right.createdAt) - new Date(left.createdAt),
          ));
        }
      } catch (loadError) {
        if (active) setError(loadError.message || 'Could not load transaction history.');
        addLog('transaction', 'GET', `/api/transactions/account/${selectedAccountId}`, 500, new Date());
      } finally {
        if (active) setTransactionsLoading(false);
      }
    };

    loadTransactions();
    return () => {
      active = false;
    };
  }, [accountsLoading, addLog, selectedAccountId, reloadKey]);

  const selectedAccount = accounts.find((account) => String(account.id) === selectedAccountId);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setError('');
    setSuccess('');
  };

  const handleAccountChange = (event) => {
    setSelectedAccountId(event.target.value);
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setError('');
    setSuccess('');
  };

  const startEdit = (transaction) => {
    setEditingId(transaction.id);
    setFormData({
      amount: String(transaction.amount ?? ''),
      transactionType: transaction.transactionType || 'TRANSFER',
      status: transaction.status || 'PENDING',
      description: transaction.description || '',
      transactionReference: transaction.transactionReference || '',
    });
    setError('');
    setSuccess('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedAccountId) {
      setError('Choose an account before creating a transaction record.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      setSuccess('');
      const transactionData = {
        accountId: Number(selectedAccountId),
        amount: Number(formData.amount),
        transactionType: formData.transactionType,
        status: formData.status,
        description: formData.description.trim(),
        transactionReference: formData.transactionReference || `DEMO-${Date.now()}`,
      };
      if (editingId) {
        await updateTransaction(editingId, transactionData);
        addLog('transaction', 'PUT', `/api/transactions/${editingId}`, 200, new Date());
      } else {
        await createTransaction(transactionData);
        addLog('transaction', 'POST', '/api/transactions', 201, new Date());
      }
      setFormData(EMPTY_FORM);
      setEditingId(null);
      setSuccess(
        `${editingId ? 'Transaction record updated' : 'Transaction record created'}. Your account balance is unchanged in this demo.`,
      );
      setReloadKey((key) => key + 1);
    } catch (submitError) {
      setError(submitError.message || 'Could not save the transaction record.');
      addLog('transaction', editingId ? 'PUT' : 'POST', editingId ? `/api/transactions/${editingId}` : '/api/transactions', 500, new Date());
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (transaction) => {
    if (!window.confirm(`Delete transaction record ${transaction.transactionReference || transaction.id}?`)) return;

    try {
      await deleteTransaction(transaction.id);
      addLog('transaction', 'DELETE', `/api/transactions/${transaction.id}`, 204, new Date());
      setError('');
      setSuccess('Transaction record deleted.');
      setReloadKey((key) => key + 1);
    } catch (deleteError) {
      setError(deleteError.message || 'Could not delete the transaction record.');
      setSuccess('');
      addLog('transaction', 'DELETE', `/api/transactions/${transaction.id}`, 500, new Date());
    }
  };

  return (
    <div className="transactions-page">
      <header className="page-heading">
        <span className="eyebrow">ACCOUNT ACTIVITY</span>
        <h1>Transactions</h1>
        <p>Review transaction records for an account or add a new demo record.</p>
      </header>

      <div className="transaction-notice" role="note">
        <span className="notice-icon" aria-hidden="true">i</span>
        <p><strong>Learning demo:</strong> creating a transaction adds a record only. It does not move money or change the account balance.</p>
      </div>

      {error && <div className="error-message" role="alert">{error}</div>}
      {success && <div className="success-message" role="status">{success}</div>}

      <div className="transactions-layout">
        <section className="surface-card transaction-form-card">
          <div className="form-card-heading">
            <span className="step-number">01</span>
            <div>
              <h2 className="section-title">{editingId ? 'Edit transaction' : 'Create a record'}</h2>
              <p className="section-description">
                {editingId ? 'Update the transaction details below.' : 'Choose which account this record belongs to.'}
              </p>
            </div>
          </div>

          {accountsLoading ? (
            <div className="loading-state">Loading your accounts…</div>
          ) : accounts.length === 0 ? (
            <div className="empty-state">
              <strong>No accounts available</strong>
              <p>Customer {DEMO_CUSTOMER_ID} needs an account before you can add activity.</p>
              <Link className="button button-secondary" to="/accounts">View accounts</Link>
            </div>
          ) : (
            <form className="transaction-form" onSubmit={handleSubmit}>
              <label htmlFor="accountId">Account</label>
              <select id="accountId" name="accountId" onChange={handleAccountChange} value={selectedAccountId} required>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.accountType || 'Account'} · {account.accountNumber || `ID ${account.id}`}
                  </option>
                ))}
              </select>
              {selectedAccount && (
                <span className="field-hint">Available balance: {formatCurrency(selectedAccount.balance)}</span>
              )}

              <label htmlFor="transactionType">Record type</label>
              <select
                id="transactionType"
                name="transactionType"
                onChange={handleInputChange}
                value={formData.transactionType}
              >
                <option value="TRANSFER">Transfer</option>
                <option value="DEPOSIT">Deposit</option>
                <option value="WITHDRAWAL">Withdrawal</option>
              </select>

              <label htmlFor="status">Status</label>
              <select id="status" name="status" onChange={handleInputChange} value={formData.status}>
                <option value="PENDING">Pending</option>
                <option value="COMPLETED">Completed</option>
                <option value="FAILED">Failed</option>
              </select>

              <label htmlFor="amount">Amount</label>
              <div className="amount-input">
                <span aria-hidden="true">$</span>
                <input
                  id="amount"
                  min="0.01"
                  name="amount"
                  onChange={handleInputChange}
                  placeholder="0.00"
                  required
                  step="0.01"
                  type="number"
                  value={formData.amount}
                />
              </div>

              <label htmlFor="description">Description <span className="optional-label">Optional</span></label>
              <textarea
                id="description"
                maxLength="160"
                name="description"
                onChange={handleInputChange}
                placeholder="What is this record for?"
                rows="3"
                value={formData.description}
              />

              {editingId && (
                <button className="button button-secondary cancel-edit-button" onClick={cancelEdit} type="button">
                  Cancel editing
                </button>
              )}
              <button className="button button-primary submit-transaction" disabled={submitting} type="submit">
                {submitting ? 'Saving record…' : editingId ? 'Save transaction changes' : 'Create transaction record'}
                {!submitting && <span aria-hidden="true">→</span>}
              </button>
            </form>
          )}
        </section>

        <section className="surface-card transaction-history-card">
          <div className="history-heading">
            <div>
              <span className="step-number">02</span>
              <h2 className="section-title">Transaction history</h2>
              <p className="section-description">Records are shown for one account at a time.</p>
            </div>
            <label className="history-account-select">
              <span className="visually-hidden">Filter by account</span>
              <select
                aria-label="Filter by account"
                disabled={accountsLoading || accounts.length === 0}
                onChange={handleAccountChange}
                value={selectedAccountId}
              >
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.accountNumber || `Account ${account.id}`}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {accountsLoading || transactionsLoading ? (
            <div className="loading-state">Loading transaction history…</div>
          ) : transactions.length === 0 ? (
            <div className="empty-state">
              <strong>No transaction records yet</strong>
              <p>Create a demo record using the form to see it listed here.</p>
            </div>
          ) : (
            <div className="transaction-list">
              {transactions.map((transaction) => (
                <TransactionRow
                  key={transaction.id}
                  onDelete={handleDelete}
                  onEdit={startEdit}
                  transaction={transaction}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function TransactionRow({ transaction, onEdit, onDelete }) {
  const type = transaction.transactionType || 'TRANSACTION';
  const isCredit = type === 'DEPOSIT';
  const formattedType = type.toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase());

  return (
    <article className="transaction-row">
      <span className={`transaction-type-mark ${isCredit ? 'is-credit' : ''}`} aria-hidden="true">
        {isCredit ? '↓' : '↑'}
      </span>
      <div className="transaction-main">
        <strong>{formattedType}</strong>
        <span>{transaction.description || 'No description'}</span>
        <small>{formatDate(transaction.createdAt)} · Ref {transaction.transactionReference || transaction.id}</small>
      </div>
      <div className="transaction-row-end">
        <strong className={isCredit ? 'is-credit' : ''}>
          {isCredit ? '+' : '−'}{formatCurrency(transaction.amount)}
        </strong>
        <span className="transaction-status">{transaction.status || 'Recorded'}</span>
      </div>
      <div className="transaction-row-actions">
        <button className="row-action" onClick={() => onEdit(transaction)} type="button">Edit</button>
        <button className="row-action row-action-danger" onClick={() => onDelete(transaction)} type="button">Delete</button>
      </div>
    </article>
  );
}

export default Transactions;
