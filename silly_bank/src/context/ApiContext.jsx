import { createContext, useState, useCallback } from 'react';

export const ApiContext = createContext();

export function ApiProvider({ children }) {
  const [logs, setLogs] = useState([]);

  const addLog = useCallback((service, method, endpoint, status, timestamp) => {
    const log = {
      id: Date.now() + Math.random(),
      service,
      method,
      endpoint,
      status,
      timestamp: new Date(timestamp).toLocaleTimeString(),
    };
    setLogs(prev => [log, ...prev].slice(0, 50)); // Keep last 50 logs
  }, []);

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  return (
    <ApiContext.Provider value={{ logs, addLog, clearLogs }}>
      {children}
    </ApiContext.Provider>
  );
}
