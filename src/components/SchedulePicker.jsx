import React, { useRef } from 'react';

const QUICK_TIMES = ['09:00', '11:30', '14:30', '17:00'];

function openNativePicker(inputEl) {
  if (!inputEl) return;
  inputEl.focus();
  if (typeof inputEl.showPicker === 'function') {
    try {
      inputEl.showPicker();
    } catch {
      // Fallback for browsers that block programmatic showPicker()
    }
  }
}

function SchedulePicker({
  dateLabel = 'Preferred Appointment Date',
  timeLabel = 'Preferred Appointment Time',
  dateValue = '',
  timeValue = '',
  onDateChange,
  onTimeChange,
  minDate,
}) {
  const dateInputRef = useRef(null);
  const timeInputRef = useRef(null);
  const todayStr = minDate || new Date().toISOString().split('T')[0];

  return (
    <div
      style={{
        padding: '0.95rem 1.05rem',
        borderRadius: '12px',
        background: 'var(--bg-canvas)',
        border: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '0.85rem',
        }}
      >
        <div>
          <label className="ph-label">{dateLabel}</label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <input
              ref={dateInputRef}
              type="date"
              className="ph-input"
              min={todayStr}
              value={dateValue || ''}
              onChange={(e) => onDateChange?.(e.target.value)}
              onClick={() => openNativePicker(dateInputRef.current)}
              style={{ paddingRight: '2.4rem', cursor: 'pointer' }}
            />
            <button
              type="button"
              aria-label="Open calendar picker"
              onClick={() => openNativePicker(dateInputRef.current)}
              style={{
                position: 'absolute',
                right: '0.6rem',
                background: 'transparent',
                border: 'none',
                color: 'var(--accent-gold)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0.2rem',
              }}
            >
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
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </button>
          </div>
        </div>

        <div>
          <label className="ph-label">{timeLabel}</label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <input
              ref={timeInputRef}
              type="time"
              className="ph-input"
              value={timeValue || ''}
              onChange={(e) => onTimeChange?.(e.target.value)}
              onClick={() => openNativePicker(timeInputRef.current)}
              style={{ paddingRight: '2.4rem', cursor: 'pointer' }}
            />
            <button
              type="button"
              aria-label="Open clock picker"
              onClick={() => openNativePicker(timeInputRef.current)}
              style={{
                position: 'absolute',
                right: '0.6rem',
                background: 'transparent',
                border: 'none',
                color: 'var(--accent-gold)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0.2rem',
              }}
            >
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
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.45rem',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
          Quick slots:
        </span>
        {QUICK_TIMES.map((slot) => (
          <button
            key={slot}
            type="button"
            className={timeValue === slot ? 'btn-gold' : 'btn-ghost'}
            style={{ padding: '0.24rem 0.6rem', fontSize: '0.74rem' }}
            onClick={() => onTimeChange?.(slot)}
          >
            {slot}
          </button>
        ))}
        {(dateValue || timeValue) && (
          <button
            type="button"
            onClick={() => {
              onDateChange?.('');
              onTimeChange?.('');
            }}
            style={{
              marginLeft: 'auto',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              fontSize: '0.74rem',
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

export default SchedulePicker;