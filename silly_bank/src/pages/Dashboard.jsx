import { useState, useEffect } from 'react';
import './Dashboard.css';

function Dashboard() {
  const [services, setServices] = useState({
    account: { status: 'checking', port: 8085 },
    transaction: { status: 'checking', port: 8086 },
  });

  useEffect(() => {
    const checkService = async (name, port) => {
      try {
        const response = await fetch(`http://localhost:${port}/health`, {
          method: 'HEAD',
        });
        setServices((prev) => ({
          ...prev,
          [name]: { ...prev[name], status: response.ok ? 'healthy' : 'unhealthy' },
        }));
      } catch {
        setServices((prev) => ({
          ...prev,
          [name]: { ...prev[name], status: 'offline' },
        }));
      }
    };

    checkService('account', 8085);
    checkService('transaction', 8086);

    const interval = setInterval(() => {
      checkService('account', 8085);
      checkService('transaction', 8086);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusClass = (status) => {
    return `status-${status}`;
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Banking System Dashboard</h1>
        <p>Monitor service health and activity</p>
      </div>

      <div className="services-grid">
        <div className="service-card">
          <div className="service-title">Account Service</div>
          <div className="service-port">Port: {services.account.port}</div>
          <div className={`service-status ${getStatusClass(services.account.status)}`}>
            {services.account.status.toUpperCase()}
          </div>
          <div className="service-endpoints">
            <small>📍 GET /api/accounts</small>
            <small>📍 POST /api/accounts</small>
            <small>📍 PUT /api/accounts/:id</small>
            <small>📍 DELETE /api/accounts/:id</small>
          </div>
        </div>

        <div className="service-card">
          <div className="service-title">Transaction Service</div>
          <div className="service-port">Port: {services.transaction.port}</div>
          <div className={`service-status ${getStatusClass(services.transaction.status)}`}>
            {services.transaction.status.toUpperCase()}
          </div>
          <div className="service-endpoints">
            <small>📍 GET /api/transactions</small>
            <small>📍 POST /api/transactions</small>
            <small>📍 GET /api/transactions/:id</small>
          </div>
        </div>
      </div>

      <div className="dashboard-info">
        <h2>System Overview</h2>
        <div className="info-content">
          <div className="info-item">
            <span className="info-label">Account Service:</span>
            <span className={`info-value ${getStatusClass(services.account.status)}`}>
              {services.account.status}
            </span>
          </div>
          <div className="info-item">
            <span className="info-label">Transaction Service:</span>
            <span className={`info-value ${getStatusClass(services.transaction.status)}`}>
              {services.transaction.status}
            </span>
          </div>
          <div className="info-item">
            <span className="info-label">System Status:</span>
            <span
              className={`info-value ${
                services.account.status === 'healthy' &&
                services.transaction.status === 'healthy'
                  ? 'status-healthy'
                  : 'status-unhealthy'
              }`}
            >
              {services.account.status === 'healthy' &&
              services.transaction.status === 'healthy'
                ? 'OPERATIONAL'
                : 'DEGRADED'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
