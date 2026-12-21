import React, { useEffect, useRef, useState } from 'react';

function NotificationBell({
  notifications = [],
  onDismissNotification,
  onOpenNotification,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <button
        type="button"
        className="btn-ghost"
        aria-label="Notifications"
        onClick={() => setOpen((prev) => !prev)}
        style={{
          position: 'relative',
          padding: '0.45rem 0.65rem',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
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
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {notifications.length > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              minWidth: '18px',
              height: '18px',
              borderRadius: '999px',
              background: 'var(--accent-gold)',
              color: '#0B0D12',
              fontSize: '0.68rem',
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 4px',
            }}
          >
            {notifications.length}
          </span>
        )}
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 'calc(100% + 0.45rem)',
            width: '320px',
            maxWidth: '90vw',
            maxHeight: '380px',
            overflowY: 'auto',
            borderRadius: '12px',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)',
            zIndex: 1200,
            padding: '0.5rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '0.35rem 0.5rem 0.55rem',
              borderBottom: '1px solid var(--border-subtle)',
              marginBottom: '0.4rem',
            }}
          >
            <strong style={{ fontSize: '0.82rem' }}>
              Notifications ({notifications.length})
            </strong>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
              Click to open & clear
            </span>
          </div>

          {notifications.length === 0 ? (
            <div
              style={{
                padding: '1rem',
                textAlign: 'center',
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
              }}
            >
              No new notifications.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    if (onOpenNotification) {
                      onOpenNotification(n);
                    } else {
                      onDismissNotification?.(n.id);
                    }
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    padding: '0.6rem 0.7rem',
                    cursor: 'pointer',
                    color: 'var(--text-primary)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      color: 'var(--accent-gold)',
                      marginBottom: '0.18rem',
                    }}
                  >
                    {n.title || 'Update'}
                  </div>
                  <div
                    style={{
                      fontSize: '0.76rem',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.35,
                    }}
                  >
                    {n.message}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;