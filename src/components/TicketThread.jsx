import React from 'react';

export default function TicketThread({ followUps = [], emptyText = 'No messages yet.' }) {
  if (!Array.isArray(followUps) || followUps.length === 0) {
    return (
      <div
        style={{
          padding: '0.85rem 1rem',
          borderRadius: '10px',
          border: '1px solid var(--border-subtle)',
          background: 'rgba(255, 255, 255, 0.02)',
          color: 'var(--text-secondary)',
          fontSize: '0.84rem',
        }}
      >
        {emptyText}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
      {followUps.map((entry, idx) => {
        const isCaretaker =
          entry.authorRole === 'admin' || entry.authorRole === 'super_admin';

        return (
          <div
            key={`${entry.createdAt || 'msg'}-${idx}`}
            style={{
              padding: '0.75rem 0.95rem',
              borderRadius: '10px',
              borderLeft: `3px solid ${isCaretaker ? '#EAB308' : '#8B5CF6'}`,
              background: isCaretaker
                ? 'rgba(234, 179, 8, 0.07)'
                : 'rgba(139, 92, 246, 0.09)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '0.25rem',
                fontSize: '0.76rem',
              }}
            >
              <strong
                style={{
                  color: isCaretaker ? '#FACC15' : '#C4B5FD',
                  letterSpacing: '0.03em',
                }}
              >
                {(isCaretaker ? 'CARETAKER' : 'RESIDENT')} •{' '}
                {entry.author || 'Member'}
                {entry.reopened ? ' (Reopened)' : ''}
              </strong>
              <span style={{ color: 'var(--text-secondary)' }}>
                {entry.createdAt || ''}
              </span>
            </div>
            <div style={{ fontSize: '0.88rem', lineHeight: 1.45 }}>
              {entry.note}
            </div>
          </div>
        );
      })}
    </div>
  );
}