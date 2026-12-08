import { useState } from 'react';
import {
  BrowserRouter as Router,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom';
import { ApiProvider } from './context/ApiContext';
import Dashboard from './pages/Dashboard';
import Accounts from './pages/Accounts';
import Transactions from './pages/Transactions';
import Users from './pages/Users';
import Login from './pages/Login';
import './App.css';

function BankLayout({ customer, onSignOut }) {
  const navigate = useNavigate();

  const handleSignOut = () => {
    onSignOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink className="brand" to="/" aria-label="Silly Bank home">
          <span className="brand-mark" aria-hidden="true">s</span>
          <span>silly<span className="brand-light">bank</span></span>
        </NavLink>

        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end>Overview</NavLink>
          <NavLink to="/accounts">Accounts</NavLink>
          <NavLink to="/transactions">Transactions</NavLink>
          <NavLink to="/users">Users</NavLink>
        </nav>

        <div className="profile-menu">
          <div className="profile-copy">
            <span className="profile-name">{customer.name}</span>
            <span className="profile-label">Demo customer</span>
          </div>
          <button className="sign-out-button" onClick={handleSignOut}>Sign out</button>
        </div>
      </header>

      <main className="page-container">
        <div className="demo-banner">
          <span className="demo-dot" aria-hidden="true" />
          Learning demo · Customer ID {customer.id} · Sign-in is not connected to the auth service yet
        </div>
        <Outlet />
      </main>
      <footer className="app-footer">
        Silly Bank learning project <span aria-hidden="true">·</span> Demo data only
      </footer>
    </div>
  );
}

function AppRoutes() {
  const [customer, setCustomer] = useState(null);

  return (
    <Routes>
      <Route
        path="/login"
        element={customer ? <Navigate to="/" replace /> : <Login onSignIn={setCustomer} />}
      />
      <Route
        element={
          customer
            ? <BankLayout customer={customer} onSignOut={() => setCustomer(null)} />
            : <Navigate to="/login" replace />
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="accounts" element={<Accounts />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="users" element={<Users />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <ApiProvider>
      <Router>
        <AppRoutes />
      </Router>
    </ApiProvider>
  );
}

export default App;
