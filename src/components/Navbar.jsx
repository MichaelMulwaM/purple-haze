import React from 'react';
import { useTheme } from '../context/ThemeContext';

function Navbar({
  currentView,
  onNavigate,
  onBrandClick,
  navItems = [],
  portalTag = 'KILELESHWA • NAIROBI',
  rightAction,
}) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header
      className="ph-navbar"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 900,
        background: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-subtle)',
        padding: '0.85rem 0',
      }}
    >
      <div
        className="ph-container"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          onClick={onBrandClick}
          style={{
            background: 'transparent',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <div
            style={{
              fontWeight: 800,
              fontSize: '1.05rem',
              letterSpacing: '0.04em',
              color: 'var(--text-primary)',
            }}
          >
            PURPLE HAZE
          </div>
          <div
            style={{
              fontSize: '0.62rem',
              fontWeight: 700,
              letterSpacing: '0.1em',
              color: 'var(--accent-gold)',
            }}
          >
            {portalTag}
          </div>
        </button>

        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.9rem',
            flexWrap: 'wrap',
          }}
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate?.(item.id)}
              style={{
                background: 'transparent',
                border: 'none',
                padding: '0.25rem 0.1rem',
                cursor: 'pointer',
                fontSize: '0.84rem',
                fontWeight: currentView === item.id ? 700 : 500,
                color:
                  currentView === item.id
                    ? 'var(--accent-gold)'
                    : 'var(--text-secondary)',
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <button
            type="button"
            className="btn-ghost"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            style={{
              padding: '0.42rem 0.6rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {theme === 'dark' ? (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          {rightAction && (
            <button
              type="button"
              className={
                rightAction.variant === 'gold' ? 'btn-gold' : 'btn-ghost'
              }
              onClick={rightAction.onClick}
              style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
            >
              {rightAction.label}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;