import React, { useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';

const ZONES_LIST = [
  'Apartment / Unit (Private)',
  'Common Areas',
  'Parking & Generator',
  'Gym & Pool',
];

function SuperAdminOverviewPage({
  tickets = [],
  accounts = [],
  onCreateAdminAccount,
  onToggleAccountStatus,
  onOpenLogs,
}) {
  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const [adminRole, setAdminRole] = useState('admin');
  const [staffFeedback, setStaffFeedback] = useState('');

  const monthTickets = tickets.filter((t) => t.monthKey === selectedMonth);
  const openTickets = monthTickets.filter((t) => t.status !== 'Solved');
  const urgentTickets = openTickets.filter(
    (t) => t.urgency === 'High' || t.urgency === 'Emergency'
  );
  const solvedCount = monthTickets.filter((t) => t.status === 'Solved').length;

  const staffAccounts = accounts.filter(
    (acc) => acc.role === 'admin' || acc.role === 'super_admin'
  );

  const handleAddStaff = (e) => {
    e.preventDefault();
    if (!adminName.trim() || !adminEmail.trim() || !adminPhone.trim()) return;

    const created = {
      id: `STF-${Math.floor(100 + Math.random() * 899)}`,
      name: adminName.trim(),
      email: adminEmail.trim(),
      phone: adminPhone.trim(),
      unit: 'Management / Desk',
      role: adminRole,
      status: 'active',
    };

    if (onCreateAdminAccount) {
      onCreateAdminAccount(created);
    }

    setAdminName('');
    setAdminEmail('');
    setAdminPhone('');
    setAdminRole('admin');
    setStaffFeedback(
      `Provisioned ${created.name} (${created.phone}) with ${
        created.role === 'super_admin' ? 'Super Admin' : 'Maintenance Admin'
      } access.`
    );
  };

  return (
    <section style={{ padding: '2rem 0 3rem' }}>
      <div className="ph-container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div>
            <span className="ph-eyebrow" style={{ marginBottom: '0.3rem' }}>
              SUPER ADMIN • PROPERTY OWNERSHIP & GOVERNANCE
            </span>
            <h1
              style={{
                margin: 0,
                fontSize: '1.6rem',
                fontWeight: 700,
                letterSpacing: '-0.02em',
              }}
            >
              Purple Haze Executive Overview
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
            <select
              className="ph-input"
              style={{ width: 'auto', padding: '0.5rem 0.8rem', fontSize: '0.84rem' }}
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              aria-label="Select reporting month"
            >
              <option value="2026-12">December 2026</option>
              <option value="2026-11">November 2026</option>
            </select>

            <button
              type="button"
              className="btn-gold"
              style={{ padding: '0.52rem 1rem', fontSize: '0.84rem' }}
              onClick={onOpenLogs}
            >
              View Full Logs & CSV →
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div className="ph-card" style={{ padding: '1.2rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              TOTAL LOGGED ({selectedMonth})
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.25rem' }}>
              {monthTickets.length}
            </div>
          </div>

          <div className="ph-card" style={{ padding: '1.2rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              ACTIVE / OPEN TICKETS
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.25rem' }}>
              {openTickets.length}
            </div>
          </div>

          <div className="ph-card" style={{ padding: '1.2rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              HIGH / EMERGENCY PRIORITY
            </div>
            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 700,
                marginTop: '0.25rem',
                color: 'var(--accent-gold)',
              }}
            >
              {urgentTickets.length}
            </div>
          </div>

          <div className="ph-card" style={{ padding: '1.2rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              RESOLVED TICKETS
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.25rem' }}>
              {solvedCount}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: '1.25rem',
            marginBottom: '1.5rem',
          }}
        >
          <div className="ph-card" style={{ padding: '1.4rem' }}>
            <h2 style={{ margin: '0 0 1rem', fontSize: '1.1rem', fontWeight: 700 }}>
              Issues by Property Zone
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {ZONES_LIST.map((z) => {
                const count = monthTickets.filter((t) => t.zone === z).length;
                const pct =
                  monthTickets.length > 0
                    ? Math.round((count / monthTickets.length) * 100)
                    : 0;
                return (
                  <div key={z}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.84rem',
                        marginBottom: '0.3rem',
                      }}
                    >
                      <span>{z}</span>
                      <strong>
                        {count} ({pct}%)
                      </strong>
                    </div>
                    <div
                      style={{
                        height: '7px',
                        borderRadius: '999px',
                        background: 'var(--bg-canvas)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          background: 'var(--accent-gold)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="ph-card" style={{ padding: '1.4rem' }}>
            <h2 style={{ margin: '0 0 1rem', fontSize: '1.1rem', fontWeight: 700 }}>
              Open High & Emergency Queue
            </h2>
            {urgentTickets.length === 0 ? (
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0 }}>
                No high or emergency open tickets in this reporting period.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {urgentTickets.map((t) => (
                  <div
                    key={t.id}
                    style={{
                      padding: '0.8rem 0.9rem',
                      borderRadius: '10px',
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-canvas)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        marginBottom: '0.3rem',
                      }}
                    >
                      <strong style={{ fontSize: '0.9rem' }}>
                        {t.id} • {t.title}
                      </strong>
                      <UrgencyBadge urgency={t.urgency} />
                    </div>
                    <div
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '0.4rem',
                      }}
                    >
                      <span>
                        {t.zone} ({t.unit}) • {t.contactPhone}
                      </span>
                      <StatusBadge status={t.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>