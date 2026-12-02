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
4. src/components/Footer.jsx
JavaScript
import React from 'react';

export function Footer() {
  return (
    <footer className="footer-wrap">
      <div className="container">
        <div className="emergency-strip">
          <div>
            <strong>Need urgent help?</strong>{' '}
            <span
              style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}
            >
              Reach the caretaker or maintenance desk directly on WhatsApp or by
              phone.
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <a href="tel:+254700000000" className="btn btn-ghost">
              Call Desk
            </a>
            <a
              href="https://wa.me/254700000000"
              target="_blank"
              rel="noreferrer"
              className="btn btn-gold"
            >
              WhatsApp
            </a>
          </div>
        </div>

        <div className="footer-base">
          <span>PURPLE HAZE RESIDENCE • KILELESHWA, NAIROBI</span>
          <span>© 2026 Purple Haze Nairobi</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;