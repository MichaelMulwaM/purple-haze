import React from 'react';
import { useTheme } from '../context/ThemeContext';

export function Navbar({
  currentView,
  onNavigate,
  portalTag = 'KILELESHWA • NAIROBI',
  roleBadge = null,
  navItems = [],
}) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand" onClick={() => onNavigate('landing')}>
          <span style={{ color: 'var(--accent-gold)', fontSize: '1.2rem' }}>
            ◆
          </span>
          <div>
            <span>PURPLE HAZE</span>
            <span className="brand-sub">{portalTag}</span>
          </div>
        </div>

        <nav className="nav-links">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`nav-link-btn ${currentView === item.id ? 'active' : ''}`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          {roleBadge && <span className="badge badge-active">{roleBadge}</span>}
          <button type="button" onClick={toggleTheme} className="btn btn-ghost">
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;