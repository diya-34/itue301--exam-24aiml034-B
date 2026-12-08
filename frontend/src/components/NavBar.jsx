import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="brand">
          <span className="brand-mark">+</span>
          <span>MediSlot</span>
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          {!token && (
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Sign In
            </NavLink>
          )}

          {token && role === 'patient' && (
            <>
              <NavLink to="/book" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Book Appointment
              </NavLink>
              <NavLink
                to="/my-appointments"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                My Appointments
              </NavLink>
            </>
          )}

          {token && role === 'doctor' && (
            <NavLink to="/doctor" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Doctor Panel
            </NavLink>
          )}
        </nav>

        {token && (
          <div className="nav-user">
            <span className="user-pill">
              {user?.name} <span className="role-chip">{role}</span>
            </span>
            <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default NavBar;
