import React, { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import AccountSettingsModal from './AccountSettingsModal';

const ROLE_LABELS = {
  resident: 'Resident',
  admin: 'Caretaker',
  super_admin: 'Super Admin',
};

function Sidebar({
  currentView,
  onNavigate,
  onBrandClick,
  navItems = [],
  portalTag = 'KILELESHWA • NAIROBI',
  currentUser = null,
  onSignOut,
}) {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const roleLabel = currentUser
    ? ROLE_LABELS[currentUser.role] || currentUser.role
    : 'Member';

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [mobileOpen]);

  const handleSelectNav = (id) => {
    setMobileOpen(false);
    if (onNavigate) {
      onNavigate(id);
    }
  };

  const handleBrandPress = () => {
    setMobileOpen(false);
    if (onBrandClick) {
      onBrandClick();
    }
  };

  return (
    <>
      {/* Compact Top Bar for Mobile & Tablet (< 900px) */}
      <div className="ph-mobile-topbar">
        <button
          type="button"
          className="ph-brand"
          onClick={handleBrandPress}
          aria-label="Purple Haze Home"
        >
          <svg
            width="24"
            height="24"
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
            <circle cx="16" cy="16" r="2.2" fill="#D4AF37" />
          </svg>
          <span className="ph-brand-text">
            <span className="ph-brand-title">PURPLE HAZE</span>
            <span className="ph-brand-sub">{roleLabel.toUpperCase()}</span>
          </span>
        </button>

        <button
          type="button"
          className="btn-ghost"
          style={{ padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
        >
          ☰ Menu
        </button>
      </div>

      {/* Backdrop for Mobile Drawer */}
      <div
        className={`ph-sidebar-backdrop ${mobileOpen ? 'is-open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Left Sidebar Rail / Slide-Over Drawer */}
      <aside
        className={`ph-sidebar ${mobileOpen ? 'is-open' : ''}`}
        aria-label="Portal Sidebar Navigation"
      >
        <div>
          <div className="ph-sidebar-brand">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
              }}
            >
              <button
                type="button"
                className="ph-brand"
                onClick={handleBrandPress}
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

              <button
                type="button"
                className="ph-sidebar-close-btn"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="ph-sidebar-section-label">
            {roleLabel} Workspace
          </div>

          <nav className="ph-sidebar-nav" aria-label="Workspace Links">
            {navItems.map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`ph-sidebar-item ${isActive ? 'active' : ''}`}
                  onClick={() => handleSelectNav(item.id)}
                >
                  <span>{item.label}</span>
                  {item.badge != null && item.badge !== '' && (
                    <span className="ph-sidebar-badge">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile & Account Dock */}
        <div className="ph-sidebar-footer">
          {currentUser && (
            <div className="ph-sidebar-user-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                }}
              >
                <span
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    background: '#34D399',
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {currentUser.name || currentUser.email}
                </span>
              </div>
              <div
                style={{
                  fontSize: '0.74rem',
                  color: 'var(--text-secondary)',
                  marginTop: '0.25rem',
                }}
              >
                <span style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>
                  {roleLabel}
                </span>
                {currentUser.unit ? ` • ${currentUser.unit}` : ''}
              </div>
            </div>
          )}

          <button
            type="button"
            className="btn-ghost"
            style={{
              width: '100%',
              padding: '0.52rem 0.75rem',
              fontSize: '0.8rem',
              justifyContent: 'space-between',
            }}
            onClick={() => {
              setMobileOpen(false);
              setSettingsOpen(true);
            }}
          >
            <span>Change Password</span>
            <span aria-hidden="true" style={{ color: 'var(--accent-gold)' }}>
              →
            </span>
          </button>

          <div className="ph-sidebar-actions-row">
            <button
              type="button"
              className="btn-ghost"
              style={{ padding: '0.48rem 0.6rem', fontSize: '0.76rem' }}
              onClick={toggleTheme}
              aria-label="Toggle color theme"
            >
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>

            <button
              type="button"
              className="btn-ghost"
              style={{ padding: '0.48rem 0.6rem', fontSize: '0.76rem' }}
              onClick={() => {
                setMobileOpen(false);
                if (onSignOut) onSignOut();
              }}
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      <AccountSettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        currentUser={currentUser}
      />
    </>
  );
}

export default Sidebar;