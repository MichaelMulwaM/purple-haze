import React, { useEffect, useRef, useState } from 'react';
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
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef(null);

  const roleLabel = currentUser
    ? ROLE_LABELS[currentUser.role] || currentUser.role
    : '';

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleClickOutside = (event) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const handleOpenPasswordModal = () => {
    setMenuOpen(false);
    setSettingsOpen(true);
  };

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
              <div ref={menuContainerRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-label="Account options and password settings"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.38rem 0.8rem',
                    borderRadius: '999px',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    background: 'var(--bg-canvas)',
                    border: menuOpen
                      ? '1px solid rgba(212, 175, 55, 0.65)'
                      : '1px solid var(--border-subtle)',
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
                      fontSize: '0.7rem',
                      color: 'var(--accent-gold)',
                      marginLeft: '0.15rem',
                      transform: menuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.15s ease',
                      display: 'inline-block',
                    }}
                  >
                    ▾
                  </span>
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="ph-card"
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 0.45rem)',
                      width: '240px',
                      padding: '0.65rem',
                      zIndex: 900,
                      border: '1px solid rgba(212, 175, 55, 0.35)',
                      boxShadow: '0 16px 36px rgba(0, 0, 0, 0.45)',
                    }}
                  >
                    <div
                      style={{
                        padding: '0.4rem 0.55rem 0.6rem',
                        marginBottom: '0.4rem',
                        borderBottom: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          color: 'var(--text-primary)',
                        }}
                      >
                        {currentUser.name || 'Signed-in User'}
                      </div>
                      <div
                        style={{
                          fontSize: '0.72rem',
                          color: 'var(--text-secondary)',
                          marginTop: '0.15rem',
                          wordBreak: 'break-all',
                        }}
                      >
                        {roleLabel}
                        {currentUser.unit ? ` • ${currentUser.unit}` : ''}
                      </div>
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleOpenPasswordModal}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        padding: '0.55rem 0.65rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'rgba(212, 175, 55, 0.1)',
                        color: 'var(--accent-gold)',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <span>Change Password</span>
                      <span aria-hidden="true">→</span>
                    </button>

                    {rightAction && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          rightAction.onClick();
                        }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.5rem',
                          padding: '0.5rem 0.65rem',
                          marginTop: '0.3rem',
                          borderRadius: '8px',
                          border: 'none',
                          background: 'transparent',
                          color: 'var(--text-secondary)',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <span>{rightAction.label}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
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