import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import '../styles/auth.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { error, clearError, isAuthenticated, login, loading, token } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  const destination = location.state?.from?.pathname || '/feed';

  useEffect(() => {
    if (isAuthenticated || token) {
      navigate('/feed', { replace: true });
    }
  }, [isAuthenticated, navigate, token]);

  const validateForm = () => {
    if (!email.trim()) {
      return 'Email is required.';
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return 'Enter a valid email address.';
    }

    if (!password) {
      return 'Password is required.';
    }

    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationMessage = validateForm();
    if (validationMessage) {
      setFormError(validationMessage);
      return;
    }

    try {
      await login({
        email: email.trim(),
        password,
      });
      navigate(destination, { replace: true });
    } catch {
      // The context already stores the server error message.
    }
  };

  return (
    <main className="auth-page">
      <section className="card auth-card">
        <div className="auth-brand">
          <div className="auth-brand__mark">MS</div>
          <div>
            <p className="auth-eyebrow">Welcome back</p>
            <h1 className="auth-title">Sign in</h1>
          </div>
        </div>

        <p className="auth-subtitle">Access your feed, post updates, and stay connected.</p>

        {formError || error ? (
          <p className="inline-error auth-message" role="alert">
            {formError || error}
          </p>
        ) : null}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field" htmlFor="login-email">
            <span className="field__label">Email</span>
            <input
              id="login-email"
              className="input"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setFormError('');
                clearError();
              }}
            />
          </label>

          <label className="field" htmlFor="login-password">
            <span className="field__label">Password</span>
            <input
              id="login-password"
              className="input"
              type="password"
              autoComplete="current-password"
              placeholder="********"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setFormError('');
                clearError();
              }}
            />
          </label>

          <button type="submit" className="button button-primary auth-button" disabled={loading}>
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="auth-footer">
          New here? <Link className="auth-link" to="/signup">Create an account</Link>
        </p>
      </section>
    </main>
  );
};

export default LoginPage;

