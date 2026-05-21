import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { ApiProvider } from './context/ApiContext';
import Dashboard from './pages/Dashboard';
import Accounts from './pages/Accounts';
import Transactions from './pages/Transactions';
import RequestLog from './components/RequestLog';
import './App.css';

function App() {
  return (
    <ApiProvider>
      <Router>
        <div className="app">
          <nav className="navbar">
            <div className="nav-brand">
              <h1>🏦 Bank Core System</h1>
            </div>
            <ul className="nav-links">
              <li>
                <Link to="/">Dashboard</Link>
              </li>
              <li>
                <Link to="/accounts">Accounts</Link>
              </li>
              <li>
                <Link to="/transactions">Transactions</Link>
              </li>
            </ul>
          </nav>

          <div className="main-container">
            <div className="content">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/accounts" element={<Accounts />} />
                <Route path="/transactions" element={<Transactions />} />
              </Routes>
            </div>

            <aside className="sidebar">
              <RequestLog />
            </aside>
          </div>
        </div>
      </Router>
    </ApiProvider>
  );
}

export default App;
