import { useContext } from 'react';
import { ApiContext } from '../context/ApiContext';
import ServiceBadge from './ServiceBadge';
import './RequestLog.css';

function RequestLog() {
  const { logs, clearLogs } = useContext(ApiContext);

  const getStatusColor = (status) => {
    if (status >= 200 && status < 300) return '#27ae60';
    if (status >= 400 && status < 500) return '#f39c12';
    if (status >= 500) return '#e74c3c';
    return '#95a5a6';
  };

  return (
    <div className="request-log">
      <div className="log-header">
        <h3>API Request Log</h3>
        <button onClick={clearLogs} className="clear-btn">
          Clear
        </button>
      </div>
      <div className="log-entries">
        {logs.length === 0 ? (
          <p className="empty-message">No API calls yet</p>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="log-entry">
              <span className="timestamp">{log.timestamp}</span>
              <ServiceBadge
                service={log.service}
                method={log.method}
                endpoint={log.endpoint}
              />
              <span
                className="status"
                style={{ backgroundColor: getStatusColor(log.status) }}
              >
                {log.status}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default RequestLog;
