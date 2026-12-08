import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar" aria-label="Main navigation">
      <Link to="/" className="navbar-brand">
        SwiftParcel
      </Link>

      <div className="navbar-links">
        {!token && <Link to="/">Login / Register</Link>}

        {token && role === 'customer' && (
          <>
            <Link to="/book">Book Parcel</Link>
            <Link to="/my-parcels">My Parcels</Link>
          </>
        )}

        {token && role === 'agent' && (
          <Link to="/agent">Agent Panel</Link>
        )}

        {token && (
          <div className="navbar-user">
            <span>
              {customer?.name} ({role})
            </span>
            <button type="button" className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

export default NavBar;
