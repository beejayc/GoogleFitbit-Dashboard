import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../App.jsx';

const styles = {
  nav: {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    background: 'rgba(15, 23, 42, 0.95)',
    backdropFilter: 'blur(8px)',
    borderBottom: '1px solid #1e293b',
    padding: '0 24px',
    height: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  logoIcon: {
    width: '30px',
    height: '30px',
    background: 'linear-gradient(135deg, #6366f1, #818cf8)',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '15px',
  },
  logoText: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#f1f5f9',
    letterSpacing: '-0.5px',
  },
  badge: {
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '20px',
    padding: '2px 10px',
    fontSize: '11px',
    color: '#64748b',
    marginLeft: '4px',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  userText: {
    fontSize: '13px',
    color: '#64748b',
    maxWidth: '180px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  logoutBtn: {
    padding: '7px 16px',
    background: 'transparent',
    border: '1px solid #334155',
    borderRadius: '8px',
    color: '#94a3b8',
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
};

export default function NavBar() {
  const { user, signOut } = useSession();
  const navigate = useNavigate();

  function handleLogout() {
    signOut();
    navigate('/login', { replace: true });
  }

  return (
    <nav style={styles.nav}>
      <div style={styles.left}>
        <div style={styles.logoIcon}>&#128154;</div>
        <span style={styles.logoText}>FitDash</span>
        <span style={styles.badge}>Demo</span>
      </div>
      <div style={styles.right}>
        {user?.email && (
          <span style={styles.userText}>{user.email}</span>
        )}
        <button
          onClick={handleLogout}
          data-testid="logout-button"
          style={styles.logoutBtn}
        >
          Log out
        </button>
      </div>
    </nav>
  );
}
