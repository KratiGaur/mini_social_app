import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import '../styles/navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const displayName = user?.username || 'User';
  const avatarLetter = displayName.trim().charAt(0).toUpperCase() || 'U';

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link className="navbar__brand" to="/feed" aria-label="Go to feed">
          <span className="navbar__logo">MS</span>
          <span className="navbar__brand-text">Mini Social</span>
        </Link>

        <div className="navbar__actions">
          <div className="navbar__profile" aria-label={`Signed in as ${displayName}`}>
            <span className="navbar__avatar">{avatarLetter}</span>
            <span className="navbar__user-info">
              <strong>{displayName}</strong>
              <small>Connected</small>
            </span>
          </div>

          <button type="button" className="button button-secondary navbar__button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
