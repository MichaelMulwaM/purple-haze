import React from 'react';
import { useTheme } from '../context/ThemeContext';
import NotificationBell from './NotificationBell';

const VIEW_TITLES = {
  'resident:requests': 'My Open Tickets',
  'resident:shared': 'Common / Shared Tickets',
  'resident:solved': 'Solved Tickets',
  'resident:report': 'Report an Issue',
  'admin:queue': 'Open Maintenance Queue',
  'admin:visitors': 'Visitor Reports',
  'admin:residents': 'Residents & Approvals',
  'admin:solved': 'Solved Tickets',
  'admin:all': 'All Tickets',
  super_overview: 'Dashboard & KPIs',
  super_logs: 'All Tickets & Logs',
  super_residents: 'Residents Directory',
  super_access: 'Access Control',
};

function WorkspaceTopBar({
  currentUser,
  activeView,
  notifications = [],
  onDismissNotification,
  onOpenNotification,
  onSignOut,
  onOpenAccountSettings,
}) {
  const { theme, toggleTheme } = useTheme();
  const title = VIEW_TITLES[activeView] || 'Purple Haze Portal';

  const roleLabel =
    currentUser?.role === 'super_admin'
      ? 'Super Admin'
      : currentUser?.role === 'admin'
      ? 'Caretaker'
      : 'Resident';

  return (
    <header
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.75rem',
        padding: '0.85rem 1.5rem',
        borderBottom: '1px solid var(--border-subtle)',
        background: 'var(--bg-surface)',
      }}
    >
      <div>
        <div
          style={{
            fontSize: '0.7rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: 'var(--accent-gold)',
            textTransform: 'uppercase',
          }}
        >
          {roleLabel} Workspace
        </div>
        <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{title}</div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
        <NotificationBell
          notifications={notifications}
          onDismissNotification={onDismissNotification}
          onOpenNotification={onOpenNotification}
        />

        <button
          type="button"
          className="btn-ghost"
          onClick={toggleTheme}
          aria-label={
            theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
          }
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          style={{
            padding: '0.45rem 0.65rem',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {theme === 'dark' ? (
            <svg
              width="17"
              height="17"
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
              width="17"
              height="17"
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

        <button
          type="button"
          className="btn-ghost"
          onClick={onOpenAccountSettings}
          style={{ padding: '0.45rem 0.8rem', fontSize: '0.8rem' }}
        >
          Account
        </button>

        <button
          type="button"
          className="btn-ghost"
          onClick={onSignOut}
          style={{ padding: '0.45rem 0.8rem', fontSize: '0.8rem' }}
        >
          Sign Out
        </button>
      </div>
    </header>
  );
}

export default WorkspaceTopBar;