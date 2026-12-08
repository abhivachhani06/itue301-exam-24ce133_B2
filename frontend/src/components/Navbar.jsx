import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'} className="brand" onClick={closeMenu}>
          <span className="brand-mark">SP</span>
          <span className="brand-name">SwiftParcel</span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          {!token ? (
            <>
              <Link to="/" className={isActive('/')} onClick={closeMenu}>
                Login
              </Link>
              <Link to="/register" className={isActive('/register')} onClick={closeMenu}>
                Register
              </Link>
            </>
          ) : (
            <>
              {role === 'customer' && (
                <>
                  <Link to="/book" className={isActive('/book')} onClick={closeMenu}>
                    Book Parcel
                  </Link>
                  <Link to="/my-parcels" className={isActive('/my-parcels')} onClick={closeMenu}>
                    My Parcels
                  </Link>
                </>
              )}

              {role === 'agent' && (
                <Link to="/agent" className={isActive('/agent')} onClick={closeMenu}>
                  Agent Panel
                </Link>
              )}

              <div className="nav-user">
                <span className="user-pill">
                  {customer?.name || 'User'} <small>({role})</small>
                </span>
                <button type="button" className="btn btn-nav-logout" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
