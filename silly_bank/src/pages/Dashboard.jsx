import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAccountsByCustomerId } from '../api/accountApi';
import { getTransactionsByAccountId } from '../api/transactionApi';
import { ApiContext } from '../context/ApiContext';
import { DEMO_CUSTOMER_ID, formatCurrency, formatDate } from '../utils/banking';
import './Dashboard.css';

function Dashboard() {
  const { addLog } = useContext(ApiContext);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadOverview = async () => {
      try {
        setLoading(true);
        setError('');
        let customerAccounts;
        try {
          customerAccounts = await getAccountsByCustomerId(DEMO_CUSTOMER_ID);
          addLog('account', 'GET', `/api/accounts/customer/${DEMO_CUSTOMER_ID}`, 200, new Date());
        } catch (requestError) {
          addLog('account', 'GET', `/api/accounts/customer/${DEMO_CUSTOMER_ID}`, 500, new Date());
          throw requestError;
        }

        const accountTransactions = await Promise.all(
          customerAccounts.map(async (account) => {
            try {
              const rows = await getTransactionsByAccountId(account.id);
              addLog('transaction', 'GET', `/api/transactions/account/${account.id}`, 200, new Date());
              return rows;
            } catch (requestError) {
              addLog('transaction', 'GET', `/api/transactions/account/${account.id}`, 500, new Date());
              throw requestError;
            }
          }),
        );

        if (active) {
          setAccounts(customerAccounts);
          setTransactions(accountTransactions.flat().sort(
            (left, right) => new Date(right.createdAt) - new Date(left.createdAt),
          ).slice(0, 5));
        }
      } catch (loadError) {
        if (active) {
          setError(loadError.message || 'Could not load your banking overview.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOverview();
    return () => {
      active = false;
    };
  }, [addLog]);

  const totalBalance = accounts.reduce((total, account) => total + Number(account.balance || 0), 0);

  return (
    <div className="dashboard-page">
      <header className="page-heading">
        <span className="eyebrow">YOUR BANK AT A GLANCE</span>
        <h1>Good to see you</h1>
        <p>Here’s a clear snapshot of your demo banking activity.</p>
      </header>

      {error && <div className="error-message" role="alert">{error}</div>}

      {loading ? (
        <div className="surface-card loading-state">Loading your overview…</div>
      ) : (
        <>
          <section className="overview-grid" aria-label="Account summary">
            <article className="balance-card">
              <div className="balance-card-top">
                <span>Total across your accounts</span>
                <span className="balance-icon" aria-hidden="true">$</span>
              </div>
              <strong>{formatCurrency(totalBalance)}</strong>
              <span className="balance-footnote">Combined account balance</span>
            </article>

            <article className="summary-card">
              <span className="summary-icon accounts-icon" aria-hidden="true">▤</span>
              <span className="summary-label">Your accounts</span>
              <strong>{accounts.length}</strong>
              <Link to="/accounts">View accounts <span aria-hidden="true">→</span></Link>
            </article>

            <article className="summary-card">
              <span className="summary-icon activity-icon" aria-hidden="true">↗</span>
              <span className="summary-label">Recent activity</span>
              <strong>{transactions.length}</strong>
              <Link to="/transactions">View transactions <span aria-hidden="true">→</span></Link>
            </article>
          </section>

          <section className="dashboard-lower">
            <div className="surface-card recent-card">
              <div className="section-header">
                <div>
                  <h2 className="section-title">Recent activity</h2>
                  <p className="section-description">Latest transaction records across your accounts</p>
                </div>
                <Link className="text-link" to="/transactions">See all <span aria-hidden="true">→</span></Link>
              </div>

              {transactions.length === 0 ? (
                <div className="empty-state">
                  <strong>No activity yet</strong>
                  <p>Transaction records you create will appear here.</p>
                </div>
              ) : (
                <div className="activity-list">
                  {transactions.map((transaction) => (
                    <ActivityRow key={transaction.id} transaction={transaction} />
                  ))}
                </div>
              )}
            </div>

            <aside className="next-step-card">
              <span className="next-step-symbol" aria-hidden="true">↗</span>
              <h2>Understand your activity</h2>
              <p>Choose an account, record a demo transaction, and see it show up in your history.</p>
              <Link className="button button-primary" to="/transactions">Go to transactions <span aria-hidden="true">→</span></Link>
            </aside>
          </section>
        </>
      )}
    </div>
  );
}

function ActivityRow({ transaction }) {
  const type = transaction.transactionType || 'TRANSACTION';
  const isCredit = type === 'DEPOSIT';
  const sign = isCredit ? '+' : '−';

  return (
    <div className="activity-row">
      <span className={`activity-type-icon ${isCredit ? 'is-credit' : ''}`} aria-hidden="true">
        {isCredit ? '↓' : '↑'}
      </span>
      <div className="activity-copy">
        <strong>{type.toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase())}</strong>
        <span>{transaction.description || `Account ending ${String(transaction.accountId).slice(-4)}`}</span>
      </div>
      <span className="activity-date">{formatDate(transaction.createdAt)}</span>
      <strong className={`activity-amount ${isCredit ? 'is-credit' : ''}`}>
        {sign}{formatCurrency(transaction.amount)}
      </strong>
    </div>
  );
}

export default Dashboard;
