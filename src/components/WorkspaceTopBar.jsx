import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const VIEW_LABELS = {
  super_overview: ['Super Admin Workspace', 'Dashboard & KPIs'],
  super_logs: ['Super Admin Workspace', 'All Tickets & Logs'],
  super_residents: ['Super Admin Workspace', 'Residents Directory'],
  super_access: ['Super Admin Workspace', 'Access Control'],
  admin: ['Caretaker Desk', 'Maintenance Queue'],
  'admin:queue': ['Caretaker Desk', 'Maintenance Queue'],
  'admin:all': ['Caretaker Desk', 'All Tickets by Month'],
  resident: ['Resident Portal', 'My Tickets'],
  'resident:requests': ['Resident Portal', 'My Tickets'],
  'resident:report': ['Resident Portal', 'Report an Issue'],
};

function WorkspaceTopBar({
  currentUser,
  activeView,
  onSignOut,
  onOpenAccountSettings,
}) {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const [workspaceName, pageName] = VIEW_LABELS[activeView] || [
    'Purple Haze Portal',
    'Workspace',
  ];

  const roleBadge =
    currentUser?.role === 'super_admin'
      ? 'Super Admin'
      : currentUser?.role === 'admin'
        ? 'Caretaker'
        : currentUser?.unit || 'Resident';

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="ph-top-utility-bar">
      <div className="ph-breadcrumb">
        <span className="ph-breadcrumb-root">{workspaceName}</span>
        <span className="ph-breadcrumb-sep">/</span>
        <strong className="ph-breadcrumb-current">{pageName}</strong>
      </div>

      <div className="ph-top-utility-right">
        <div className="ph-user-menu-wrap" ref={dropdownRef}>
          <button
            type="button"
            className="ph-user-chip ph-user-chip-btn"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="ph-live-dot" />
            <span className="ph-user-chip-name">
              {currentUser?.name || 'Member'}
            </span>
            <span className="ph-user-chip-role">{roleBadge}</span>
            <span
              className="ph-user-chip-caret"
              style={{
                transform: menuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              }}
            >
              ▾
            </span>
          </button>

          {menuOpen && (
            <div className="ph-user-dropdown" role="menu">
              <div className="ph-user-dropdown-header">
                <div className="ph-user-dropdown-name">
                  {currentUser?.name || 'Member'}
                </div>
                <div className="ph-user-dropdown-email">
                  {currentUser?.email || roleBadge}
                </div>
              </div>

              <button
                type="button"
                role="menuitem"
                className="ph-user-dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  if (onOpenAccountSettings) onOpenAccountSettings();
                }}
              >
                <span>Account Settings</span>
                <span className="ph-user-dropdown-hint">Password</span>
              </button>

              {onSignOut && (
                <button
                  type="button"
                  role="menuitem"
                  className="ph-user-dropdown-item ph-user-dropdown-danger"
                  onClick={() => {
                    setMenuOpen(false);
                    onSignOut();
                  }}
                >
                  <span>Sign Out</span>
                </button>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          className="btn-ghost"
          onClick={toggleTheme}
          style={{ padding: '0.42rem 0.8rem', fontSize: '0.78rem' }}
        >
          {theme === 'dark' ? '☀ Light Mode' : '☾ Dark Mode'}
        </button>

        {onSignOut && (
          <button
            type="button"
            className="btn-ghost"
            onClick={onSignOut}
            style={{
              padding: '0.42rem 0.8rem',
              fontSize: '0.78rem',
              color: '#F87171',
              borderColor: 'rgba(248, 113, 113, 0.35)',
            }}
          >
            Sign Out
          </button>
        )}
      </div>
    </header>
  );
}

export default WorkspaceTopBar;