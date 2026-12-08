import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import AccountSettingsModal from './AccountSettingsModal';

const ROLE_LABELS = {
  resident: 'Resident',
  admin: 'Caretaker',
  super_admin: 'Super Admin',
};

function Navbar({
  currentView,
  onNavigate,
  onBrandClick,
  navItems = [],
  portalTag = 'KILELESHWA • NAIROBI',
  rightAction = null,
  currentUser = null,
}) {
  const { theme, toggleTheme } = useTheme();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const roleLabel = currentUser
    ? ROLE_LABELS[currentUser.role] || currentUser.role
    : '';

  return (
    <>
      <header className="ph-navbar">
        <div className="ph-container ph-navbar-inner">
          {/* Logo */}
          <button
            type="button"
            className="ph-brand"
            onClick={() =>
              onBrandClick ? onBrandClick() : onNavigate && onNavigate('landing')
            }
            aria-label="Purple Haze Home"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              style={{ flexShrink: 0 }}
            >
              <polygon
                points="16,2 28,9 28,23 16,30 4,23 4,9"
                stroke="#D4AF37"
                strokeWidth="1.8"
                fill="rgba(212, 175, 55, 0.08)"
              />
              <polygon
                points="16,7 23.5,11.5 23.5,20.5 16,25 8.5,20.5 8.5,11.5"
                stroke="#D4AF37"
                strokeWidth="1.2"
                opacity="0.7"
              />
              <line
                x1="16"
                y1="2"
                x2="16"
                y2="30"
                stroke="#D4AF37"
                strokeWidth="1"
                opacity="0.55"
              />
              <line
                x1="4"
                y1="16"
                x2="28"
                y2="16"
                stroke="#D4AF37"
                strokeWidth="1"
                opacity="0.55"
              />
              <circle cx="16" cy="16" r="2.2" fill="#D4AF37" />
            </svg>

            <span className="ph-brand-text">
              <span className="ph-brand-title">PURPLE HAZE</span>
              <span className="ph-brand-sub">{portalTag}</span>
            </span>
          </button>

          {/* Center Navigation */}
          <nav className="ph-nav-links" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`ph-nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => onNavigate && onNavigate(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              flexWrap: 'wrap',
            }}
          >
            {currentUser && (
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                title="Open Account Settings & Password"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.35rem 0.7rem',
                  borderRadius: '999px',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    background: '#34D399',
                  }}
                />
                <span>{currentUser.name || currentUser.email}</span>
                <span style={{ color: 'var(--accent-gold)', fontSize: '0.72rem' }}>
                  • {roleLabel}
                </span>
                <span
                  aria-hidden="true"
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-secondary)',
                    marginLeft: '0.1rem',
                  }}
                >
                  ⚙
                </span>
              </button>
            )}

            {rightAction && (
              <button
                type="button"
                className={
                  rightAction.variant === 'ghost' ? 'btn-ghost' : 'btn-gold'
                }
                style={{ padding: '0.5rem 0.95rem', fontSize: '0.82rem' }}
                onClick={rightAction.onClick}
              >
                {rightAction.label}
              </button>
            )}

            <button
              type="button"
              className="btn-ghost"
              style={{ padding: '0.5rem 0.85rem', fontSize: '0.82rem' }}
              onClick={toggleTheme}
              aria-label="Toggle color theme"
            >
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </div>
      </header>

      <AccountSettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        currentUser={currentUser}
      />
    </>
  );
}

export default Navbar;