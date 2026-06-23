import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import '../styles/auth.css';

const SignupPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { error, clearError, isAuthenticated, loading, signup, token } = useAuth();

  const [username, setUsername] = useState('');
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
    if (username.trim().length < 3) {
      return 'Username must be at least 3 characters long.';
    }

    if (!email.trim()) {
      return 'Email is required.';
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return 'Enter a valid email address.';
    }

    if (password.length < 6) {
      return 'Password must be at least 6 characters long.';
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
      await signup({
        username: username.trim(),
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
            <p className="auth-eyebrow">Join the network</p>
            <h1 className="auth-title">Create account</h1>
          </div>
        </div>

        <p className="auth-subtitle">Set up your profile and start sharing with the feed.</p>

        {formError || error ? (
          <p className="inline-error auth-message" role="alert">
            {formError || error}
          </p>
        ) : null}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field" htmlFor="signup-username">
            <span className="field__label">Username</span>
            <input
              id="signup-username"
              className="input"
              type="text"
              autoComplete="username"
              placeholder="yourname"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                setFormError('');
                clearError();
              }}
            />
          </label>

          <label className="field" htmlFor="signup-email">
            <span className="field__label">Email</span>
            <input
              id="signup-email"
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

          <label className="field" htmlFor="signup-password">
            <span className="field__label">Password</span>
            <input
              id="signup-password"
              className="input"
              type="password"
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setFormError('');
                clearError();
              }}
            />
          </label>

          <button type="submit" className="button button-primary auth-button" disabled={loading}>
            {loading ? 'Creating account...' : 'Signup'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link className="auth-link" to="/">Login</Link>
        </p>
      </section>
    </main>
  );
};

export default SignupPage;
