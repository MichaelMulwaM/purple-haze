import React from 'react';
import { useTheme } from '../context/ThemeContext';

function WorkspaceQuickActions({ onSignOut, children }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.55rem',
        flexWrap: 'wrap',
      }}
    >
      {children}

      <button
        type="button"
        className="btn-ghost"
        onClick={toggleTheme}
        style={{ padding: '0.48rem 0.85rem', fontSize: '0.8rem' }}
        title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
      >
        {theme === 'dark' ? '☀ Light Mode' : '☾ Dark Mode'}
      </button>

      {onSignOut && (
        <button
          type="button"
          className="btn-ghost"
          onClick={onSignOut}
          style={{
            padding: '0.48rem 0.85rem',
            fontSize: '0.8rem',
            color: '#F87171',
            borderColor: 'rgba(248, 113, 113, 0.35)',
          }}
        >
          Sign Out
        </button>
      )}
    </div>
  );
}

export default WorkspaceQuickActions;