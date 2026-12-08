import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Login.css';

function Login({ onSignIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const emailName = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
    const name = emailName
      ? emailName.replace(/\b\w/g, (letter) => letter.toUpperCase())
      : 'Demo customer';

    onSignIn({ email, name, id: 2002 });
  };

  return (
    <main className="login-page">
      <section className="login-intro">
        <Link className="brand login-brand" to="/login">
          <span className="brand-mark" aria-hidden="true">s</span>
          <span>silly<span className="brand-light">bank</span></span>
        </Link>
        <div className="intro-content">
          <span className="eyebrow">YOUR MONEY, MADE CLEAR</span>
          <h1>A simpler view of your banking.</h1>
          <p>See your accounts, understand your activity, and explore how a banking app fits together.</p>
        </div>
        <div className="intro-footnote">A learning project built with microservices</div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <span className="eyebrow">WELCOME</span>
          <h2>Sign in to your demo</h2>
          <p className="login-subtitle">Enter any email and password to explore the frontend.</p>

          <div className="login-notice" role="note">
            <strong>Demo sign-in only</strong>
            <span>This form is not connected to the auth service. Don’t enter a real password.</span>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <label htmlFor="email">Email address</label>
            <input
              autoComplete="email"
              id="email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />

            <label htmlFor="password">Password</label>
            <input
              autoComplete="current-password"
              id="password"
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter any demo password"
              required
              type="password"
              value={password}
            />

            <button className="button button-primary login-submit" type="submit">
              Continue to demo <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="login-security-note">
            Your password stays in this form only. It is never sent to a server or saved.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;
