import React, { useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';
import { formatTicketTimestamp } from '../utils/formatDate';

const ZONES_LIST = [
  'Apartment / Unit (Private)',
  'Common Areas',
  'Parking & Generator',
  'Gym & Pool',
];

function SuperAdminOverviewPage({
  currentUser = null,
  tickets = [],
  accounts = [],
  onCreateAdminAccount,
  onToggleAccountStatus,
  onDeleteResidentAccount,
  onOpenLogs,
}) {
  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const [urgentSourceFilter, setUrgentSourceFilter] = useState('All'); // 'All' | 'Resident' | 'Visitor'
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminRole, setAdminRole] = useState('admin');
  const [staffFeedback, setStaffFeedback] = useState('');

  const [showAllResidents, setShowAllResidents] = useState(false);
  const [residentSearch, setResidentSearch] = useState('');
  const [selectedResident, setSelectedResident] = useState(null);
  const [inspectedTicket, setInspectedTicket] = useState(null);
  const [showFullPhoto, setShowFullPhoto] = useState(false);

  const monthTickets = tickets.filter(
    (t) => (t.monthKey || '2026-12') === selectedMonth
  );
  const openTickets = monthTickets.filter((t) => t.status !== 'Solved');
  const urgentTickets = openTickets.filter((t) => {
    const isUrgent = t.urgency === 'High' || t.urgency === 'Emergency';
    const matchesSource =
      urgentSourceFilter === 'All' ||
      (t.source || 'Resident') === urgentSourceFilter;
    return isUrgent && matchesSource;
  });
  const solvedCount = monthTickets.filter((t) => t.status === 'Solved').length;

  const staffAccounts = accounts.filter(
    (acc) => acc.role === 'admin' || acc.role === 'super_admin'
  );

  // Automatically sorted ascending by Apartment number (Apt A-001, Apt A-002, ...)
  const sortedResidents = accounts
    .filter((acc) => acc.role === 'resident')
    .sort((a, b) =>
      (a.unit || '').localeCompare(b.unit || '', undefined, {
        numeric: true,
        sensitivity: 'base',
      })
    );

  const filteredResidents = sortedResidents.filter((res) => {
    if (!residentSearch.trim()) return true;
    const q = residentSearch.toLowerCase();
    return (
      (res.unit || '').toLowerCase().includes(q) ||
      (res.name || '').toLowerCase().includes(q) ||
      (res.email || '').toLowerCase().includes(q) ||
      (res.phone || '').toLowerCase().includes(q)
    );
  });

  const displayedResidents = showAllResidents
    ? filteredResidents
    : sortedResidents.slice(0, 10);

  const handleAddStaff = (e) => {
    e.preventDefault();
    if (
      !adminName.trim() ||
      !adminEmail.trim() ||
      !adminPhone.trim() ||
      adminPassword.length < 6
    ) {
      setStaffFeedback(
        'Please fill all fields and provide a password of at least 6 characters.'
      );
      return;
    }

    const created = {
      id: `STF-${Math.floor(100 + Math.random() * 899)}`,
      name: adminName.trim(),
      email: adminEmail.trim(),
      phone: adminPhone.trim(),
      password: adminPassword,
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
    setAdminPassword('');
    setAdminRole('admin');
    setStaffFeedback(
      `Provisioned ${created.name} (${created.phone}) with ${
        created.role === 'super_admin' ? 'Super Admin' : 'Maintenance Admin'
      } access and their chosen login password.`
    );
  };

  const handleRemoveResident = (res) => {
    if (!onDeleteResidentAccount) return;
    const confirmed = window.confirm(
      `Remove ${res.name} (${res.unit}) from the resident directory? Their past maintenance tickets will remain in the logs.`
    );
    if (confirmed) {
      onDeleteResidentAccount(res.id);
      if (selectedResident?.id === res.id) {
        setSelectedResident(null);
        setInspectedTicket(null);
      }
    }
  };

  if (inspectedTicket) {
    const isVisitor = inspectedTicket.source === 'Visitor';
    return (
      <section style={{ padding: '1.75rem 0 3rem' }}>
        <div className="ph-container" style={{ maxWidth: '880px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              paddingBottom: '0.9rem',
              marginBottom: '1.25rem',
              borderBottom: '1px solid var(--border-subtle)',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setInspectedTicket(null);
                setShowFullPhoto(false);
              }}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                color: 'var(--accent-gold)',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
              }}
            >
              ← Back to{' '}
              {selectedResident
                ? `${selectedResident.name}'s Tickets`
                : 'Executive Overview'}
            </button>

            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.09em',
                color: 'var(--text-secondary)',
              }}
            >
              ● TICKET #{inspectedTicket.id}
            </span>
          </div>

          <div className="ph-card" style={{ padding: '1.65rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
                marginBottom: '0.65rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  flexWrap: 'wrap',
                }}
              >
                <span
                  style={{
                    fontSize: '1.15rem',
                    fontWeight: 800,
                    color: 'var(--accent-gold)',
                  }}
                >
                  {inspectedTicket.id}
                </span>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    padding: '0.25rem 0.6rem',
                    borderRadius: '999px',
                    background: isVisitor
                      ? 'rgba(212, 175, 55, 0.14)'
                      : 'rgba(139, 92, 246, 0.16)',
                    color: isVisitor ? 'var(--accent-gold)' : '#C4B5FD',
                    border: isVisitor
                      ? '1px solid rgba(212, 175, 55, 0.35)'
                      : '1px solid rgba(139, 92, 246, 0.3)',
                  }}
                >
                  {isVisitor ? 'VISITOR' : 'RESIDENT'}
                </span>
                <UrgencyBadge urgency={inspectedTicket.urgency} />
              </div>
              <StatusBadge status={inspectedTicket.status} />
            </div>

            <h1
              style={{
                margin: '0 0 1rem',
                fontSize: 'clamp(1.35rem, 3vw, 1.7rem)',
                fontWeight: 700,
              }}
            >
              {inspectedTicket.title}
            </h1>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: '0.85rem',
                padding: '0.95rem 1.1rem',
                borderRadius: '10px',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
                marginBottom: '1.3rem',
              }}
            >
              <div>
                <div className="ph-label">DATE LOGGED</div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  {formatTicketTimestamp(inspectedTicket)}
                </div>
              </div>
              <div>
                <div className="ph-label">REPORTED BY</div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  {inspectedTicket.submittedBy || 'Resident'} (
                  {inspectedTicket.unit})
                </div>
              </div>
              <div>
                <div className="ph-label">PROPERTY ZONE</div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  {inspectedTicket.zone}
                </div>
              </div>
              <div>
                <div className="ph-label">CONTACT PHONE</div>
                <div
                  style={{
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: 'var(--accent-gold)',
                  }}
                >
                  {inspectedTicket.contactPhone || 'Not provided'}
                </div>
              </div>
            </div>

            {inspectedTicket.photoUrl && (
              <div style={{ marginBottom: '1.3rem' }}>
                <div className="ph-label">
                  ATTACHED PHOTO ({inspectedTicket.photoName})
                </div>
                <div
                  style={{
                    borderRadius: '12px',
                    overflow: 'hidden',
                    border: '1px solid var(--border-subtle)',
                    background: 'var(--bg-canvas)',
                  }}
                >
                  <img
                    src={inspectedTicket.photoUrl}
                    alt={inspectedTicket.title}
                    style={{
                      width: '100%',
                      maxHeight: showFullPhoto ? 'none' : '300px',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.65rem 0.9rem',
                      background: 'rgba(9, 11, 16, 0.85)',
                    }}
                  >
                    <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                      {inspectedTicket.photoName}
                    </span>
                    <button
                      type="button"
                      className="btn-gold"
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.74rem' }}
                      onClick={() => setShowFullPhoto((prev) => !prev)}
                    >
                      {showFullPhoto ? 'Collapse Photo' : 'View Full Photo'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div style={{ marginBottom: '1.1rem' }}>
              <div className="ph-label">ISSUE DESCRIPTION</div>
              <div
                style={{
                  padding: '0.95rem 1.1rem',
                  borderRadius: '10px',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.9rem',
                  lineHeight: 1.6,
                }}
              >
                {inspectedTicket.description}
              </div>
            </div>

            {inspectedTicket.caretakerNote && (
              <div
                style={{
                  padding: '0.8rem 1rem',
                  borderRadius: '8px',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.84rem',
                  color: 'var(--text-secondary)',
                  marginBottom: '0.9rem',
                }}
              >
                <strong style={{ color: 'var(--text-primary)' }}>
                  Caretaker Note:
                </strong>{' '}
                {inspectedTicket.caretakerNote}
              </div>
            )}

            {inspectedTicket.followUps &&
              inspectedTicket.followUps.length > 0 && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.45rem',
                  }}
                >
                  {inspectedTicket.followUps.map((fu, idx) => (
                    <div
                      key={idx}
                      style={{
                        fontSize: '0.82rem',
                        padding: '0.55rem 0.8rem',
                        borderRadius: '8px',
                        borderLeft: '3px solid var(--accent-gold)',
                        background: 'rgba(212, 175, 55, 0.06)',
                      }}
                    >
                      <strong>{fu.author}:</strong> {fu.note}
                    </div>
                  ))}
                </div>
              )}
          </div>
        </div>
      </section>
    );
  }

  if (selectedResident) {
    const residentTickets = tickets.filter((t) => {
      if (t.source === 'Visitor') return false;
      const byId =
        Boolean(selectedResident.id) && t.submittedById === selectedResident.id;
      const byEmail =
        Boolean(selectedResident.email) &&
        (t.submittedByEmail || '').toLowerCase() ===
          selectedResident.email.toLowerCase();
      const byUnit =
        Boolean(selectedResident.unit) && t.unit === selectedResident.unit;
      return byId || byEmail || byUnit;
    });

    const resSolved = residentTickets.filter(
      (t) => t.status === 'Solved'
    ).length;
    const resOpen = residentTickets.length - resSolved;

    return (
      <section style={{ padding: '1.75rem 0 3rem' }}>
        <div className="ph-container" style={{ maxWidth: '920px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              paddingBottom: '0.9rem',
              marginBottom: '1.25rem',
              borderBottom: '1px solid var(--border-subtle)',
            }}
          >
            <button
              type="button"
              onClick={() => setSelectedResident(null)}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                color: 'var(--accent-gold)',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
              }}
            >
              ← Back to Executive Overview
            </button>

            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.09em',
                color: 'var(--accent-gold)',
              }}
            >
              ● {selectedResident.unit || 'APARTMENT'} • RESIDENT TICKET HISTORY
            </span>
          </div>

          <div
            className="ph-card"
            style={{ padding: '1.5rem', marginBottom: '1.25rem' }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: '1rem',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: 'var(--accent-gold)',
                    marginBottom: '0.25rem',
                  }}
                >
                  {selectedResident.unit}
                </div>
                <h1
                  style={{
                    margin: '0 0 0.35rem',
                    fontSize: '1.45rem',
                    fontWeight: 700,
                  }}
                >
                  {selectedResident.name}
                </h1>
                <div
                  style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}
                >
                  {selectedResident.email} • {selectedResident.phone}
                </div>
              </div>

              <div
                style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}
              >
                <span
                  style={{
                    padding: '0.25rem 0.65rem',
                    borderRadius: '999px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    background:
                      selectedResident.status === 'active'
                        ? 'rgba(16, 185, 129, 0.14)'
                        : 'rgba(239, 68, 68, 0.14)',
                    color:
                      selectedResident.status === 'active'
                        ? '#34D399'
                        : '#F87171',
                  }}
                >
                  {selectedResident.status === 'active' ? 'Active' : 'Suspended'}
                </span>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '0.85rem',
                marginTop: '1.15rem',
                paddingTop: '1rem',
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <div>
                <div
                  style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}
                >
                  TOTAL TICKETS
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                  {residentTickets.length}
                </div>
              </div>
              <div>
                <div
                  style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}
                >
                  OPEN / ACTIVE
                </div>
                <div
                  style={{
                    fontSize: '1.35rem',
                    fontWeight: 700,
                    color: 'var(--accent-gold)',
                  }}
                >
                  {resOpen}
                </div>
              </div>
              <div>
                <div
                  style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}
                >
                  SOLVED
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                  {resSolved}
                </div>
              </div>
            </div>
          </div>

          <div className="ph-card" style={{ padding: '1.4rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
                marginBottom: '1rem',
              }}
            >
              <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                Tickets Logged by {selectedResident.name} (
                {selectedResident.unit})
              </h2>
              <span
                style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}
              >
                Click any ticket to view full details
              </span>
            </div>

            {residentTickets.length === 0 ? (
              <p
                style={{
                  margin: 0,
                  fontSize: '0.86rem',
                  color: 'var(--text-secondary)',
                }}
              >
                No maintenance tickets recorded for this resident or apartment
                yet.
              </p>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.8rem',
                }}
              >
                {residentTickets.map((t, index) => (
                  <div
                    key={t.id}
                    onClick={() => {
                      setInspectedTicket(t);
                      setShowFullPhoto(false);
                    }}
                    style={{
                      padding: '0.95rem 1rem',
                      borderRadius: '10px',
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-canvas)',
                      cursor: 'pointer',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                        marginBottom: '0.35rem',
                      }}
                    >
                      <div>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minWidth: '1.45rem',
                            padding: '0.1rem 0.42rem',
                            borderRadius: '6px',
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            background: 'rgba(212, 175, 55, 0.14)',
                            color: 'var(--accent-gold)',
                            border: '1px solid rgba(212, 175, 55, 0.35)',
                            marginRight: '0.45rem',
                          }}
                        >
                          {index + 1}
                        </span>
                        <strong
                          style={{
                            color: 'var(--accent-gold)',
                            marginRight: '0.5rem',
                            fontSize: '0.82rem',
                          }}
                        >
                          {t.id}
                        </strong>
                        <strong style={{ fontSize: '0.95rem' }}>{t.title}</strong>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          gap: '0.45rem',
                          alignItems: 'center',
                        }}
                      >
                        <UrgencyBadge urgency={t.urgency} />
                        <StatusBadge status={t.status} />
                      </div>
                    </div>

                    <div
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                        marginBottom: '0.5rem',
                      }}
                    >
                      {t.zone} • {t.unit} • Logged{' '}
                      <strong style={{ color: 'var(--text-primary)' }}>
                        {formatTicketTimestamp(t)}
                      </strong>
                    </div>

                    <p
                      style={{
                        margin: '0 0 0.5rem',
                        fontSize: '0.85rem',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.5,
                      }}
                    >
                      {t.description}
                    </p>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.8rem',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {t.caretakerNote && (
                          <>
                            <strong style={{ color: 'var(--text-primary)' }}>
                              Caretaker Note:
                            </strong>{' '}
                            {t.caretakerNote}
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ padding: '0.35rem 0.7rem', fontSize: '0.76rem' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectedTicket(t);
                          setShowFullPhoto(false);
                        }}
                      >
                        View Full Details →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section style={{ padding: '1.5rem 0 3rem' }}>
      <div className="ph-container">
        {/* Personalized Top Workspace Header */}
        <div className="ph-workspace-topbar">
          <div>
            <div className="ph-workspace-meta">
              <span className="ph-role-pill">
                Super Admin • Property Ownership
              </span>
              <span
                style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}
              >
                {sortedResidents.length} residents • {staffAccounts.length} staff
              </span>
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: 'clamp(1.35rem, 2.6vw, 1.7rem)',
                fontWeight: 700,
                letterSpacing: '-0.02em',
              }}
            >
              Welcome back, {currentUser?.name || 'Property Owner'}
            </h1>
            <p
              style={{
                margin: '0.2rem 0 0',
                fontSize: '0.84rem',
                color: 'var(--text-secondary)',
              }}
            >
              Executive KPIs, priority alerts, and resident & caretaker access
              governance across Purple Haze.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '0.6rem',
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            <select
              className="ph-input"
              style={{
                width: 'auto',
                padding: '0.48rem 0.8rem',
                fontSize: '0.82rem',
              }}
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
              style={{ padding: '0.48rem 0.95rem', fontSize: '0.82rem' }}
              onClick={onOpenLogs}
            >
              All Tickets & CSV →
            </button>
          </div>
        </div>

        {/* 4 KPI Cards (Single Row on Desktop) */}
        <div className="ph-kpi-grid-4">
          <div className="ph-card" style={{ padding: '1.15rem' }}>
            <div
              style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}
            >
              TOTAL LOGGED ({selectedMonth})
            </div>
            <div
              style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.2rem' }}
            >
              {monthTickets.length}
            </div>
          </div>

          <div className="ph-card" style={{ padding: '1.15rem' }}>
            <div
              style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}
            >
              ACTIVE / OPEN TICKETS
            </div>
            <div
              style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.2rem' }}
            >
              {openTickets.length}
            </div>
          </div>

          <div className="ph-card" style={{ padding: '1.15rem' }}>
            <div
              style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}
            >
              HIGH / EMERGENCY PRIORITY
            </div>
            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                marginTop: '0.2rem',
                color: 'var(--accent-gold)',
              }}
            >
              {urgentTickets.length}
            </div>
          </div>

          <div className="ph-card" style={{ padding: '1.15rem' }}>
            <div
              style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}
            >
              RESOLVED TICKETS
            </div>
            <div
              style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.2rem' }}
            >
              {solvedCount}
            </div>
          </div>
        </div>

        {/* Zone Breakdown & Urgent Queue */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '1.25rem',
            marginBottom: '1.5rem',
          }}
        >
          <div className="ph-card" style={{ padding: '1.4rem' }}>
            <h2 style={{ margin: '0 0 1rem', fontSize: '1.1rem', fontWeight: 700 }}>
              Issues by Property Zone
            </h2>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.85rem',
              }}
            >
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
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
                marginBottom: '1rem',
              }}
            >
              <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                Open High & Emergency Queue
              </h2>
              <select
                className="ph-input"
                style={{
                  width: 'auto',
                  padding: '0.35rem 0.65rem',
                  fontSize: '0.78rem',
                }}
                value={urgentSourceFilter}
                onChange={(e) => setUrgentSourceFilter(e.target.value)}
                aria-label="Filter urgent queue by source"
              >
                <option value="All">All Sources</option>
                <option value="Resident">Residents</option>
                <option value="Visitor">Visitors</option>
              </select>
            </div>
            {urgentTickets.length === 0 ? (
              <p
                style={{
                  fontSize: '0.86rem',
                  color: 'var(--text-secondary)',
                  margin: 0,
                }}
              >
                No high or emergency open tickets match this filter.
              </p>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                }}
              >
                {urgentTickets.map((t, index) => {
                  const isVisitor = t.source === 'Visitor';
                  return (
                    <div
                      key={t.id}
                      onClick={() => {
                        setInspectedTicket(t);
                        setShowFullPhoto(false);
                      }}
                      style={{
                        padding: '0.8rem 0.9rem',
                        borderRadius: '10px',
                        border: '1px solid var(--border-subtle)',
                        background: 'var(--bg-canvas)',
                        cursor: 'pointer',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '0.5rem',
                          flexWrap: 'wrap',
                          marginBottom: '0.3rem',
                        }}
                      >
                        <strong style={{ fontSize: '0.9rem' }}>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              minWidth: '1.4rem',
                              padding: '0.08rem 0.38rem',
                              borderRadius: '5px',
                              fontSize: '0.7rem',
                              fontWeight: 800,
                              background: 'rgba(212, 175, 55, 0.14)',
                              color: 'var(--accent-gold)',
                              border: '1px solid rgba(212, 175, 55, 0.35)',
                              marginRight: '0.45rem',
                            }}
                          >
                            {index + 1}
                          </span>
                          {t.id} • {t.title}
                        </strong>
                        <div
                          style={{
                            display: 'flex',
                            gap: '0.4rem',
                            alignItems: 'center',
                          }}
                        >
                          <span
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              padding: '0.18rem 0.48rem',
                              borderRadius: '999px',
                              background: isVisitor
                                ? 'rgba(212, 175, 55, 0.14)'
                                : 'rgba(139, 92, 246, 0.14)',
                              color: isVisitor
                                ? 'var(--accent-gold)'
                                : '#C4B5FD',
                            }}
                          >
                            {isVisitor ? 'Visitor' : 'Resident'}
                          </span>
                          <UrgencyBadge urgency={t.urgency} />
                        </div>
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
                          {isVisitor
                            ? `${t.submittedBy || 'Anonymous Visitor'} • ${t.zone}`
                            : `${t.submittedBy || 'Resident'} (${t.unit}) • ${t.zone}`}{' '}
                          - {formatTicketTimestamp(t)} • {t.contactPhone}
                        </span>
                        <StatusBadge status={t.status} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Residents & Staff Directory Anchor */}
        <div id="super-directory">
          {/* Staff & Admin Accounts */}
          <div
            className="ph-card"
            style={{ padding: '1.5rem', marginBottom: '1.5rem' }}
          >
            <div style={{ marginBottom: '1.1rem' }}>
              <span
                style={{
                  display: 'inline-block',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.09em',
                  color: 'var(--accent-gold)',
                  marginBottom: '0.3rem',
                }}
              >
                ACCESS CONTROL • SUPER ADMIN ONLY
              </span>
              <h2
                style={{
                  margin: '0 0 0.25rem',
                  fontSize: '1.15rem',
                  fontWeight: 700,
                }}
              >
                Create & Manage Admin Accounts
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)',
                }}
              >
                Provision Maintenance Admin (Caretaker) accounts with login
                credentials and phone contact details—never exposed on public
                sign-up.
              </p>
            </div>

            {staffFeedback && (
              <div
                style={{
                  padding: '0.75rem 0.95rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(52, 211, 153, 0.35)',
                  background: 'rgba(16, 185, 129, 0.1)',
                  fontSize: '0.84rem',
                  marginBottom: '1rem',
                }}
              >
                {staffFeedback}
              </div>
            )}

            <form
              onSubmit={handleAddStaff}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
                gap: '0.75rem',
                marginBottom: '1.35rem',
                alignItems: 'end',
              }}
            >
              <div>
                <label className="ph-label" htmlFor="stf-name">
                  STAFF FULL NAME
                </label>
                <input
                  id="stf-name"
                  type="text"
                  className="ph-input"
                  placeholder="e.g., Joseph Kamau"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="ph-label" htmlFor="stf-email">
                  WORK EMAIL
                </label>
                <input
                  id="stf-email"
                  type="email"
                  className="ph-input"
                  placeholder="kamau@purplehaze.co.ke"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="ph-label" htmlFor="stf-phone">
                  PHONE NUMBER
                </label>
                <input
                  id="stf-phone"
                  type="tel"
                  className="ph-input"
                  placeholder="+254 722 111 222"
                  value={adminPhone}
                  onChange={(e) => setAdminPhone(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="ph-label" htmlFor="stf-password">
                  INITIAL PASSWORD
                </label>
                <input
                  id="stf-password"
                  type="password"
                  className="ph-input"
                  placeholder="Min 6 characters"
                  minLength={6}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="ph-label" htmlFor="stf-role">
                  ADMIN ROLE
                </label>
                <select
                  id="stf-role"
                  className="ph-input"
                  value={adminRole}
                  onChange={(e) => setAdminRole(e.target.value)}
                >
                  <option value="admin">Maintenance Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn-gold"
                style={{ padding: '0.65rem 1rem', fontSize: '0.84rem' }}
              >
                + Create Admin Account
              </button>
            </form>

            <div className="ph-table-wrap">
              <table className="ph-table" style={{ fontSize: '0.85rem' }}>
                <thead>
                  <tr>
                    <th style={{ width: '40px' }}>#</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {staffAccounts.map((acc, index) => (
                    <tr key={acc.id}>
                      <td
                        style={{
                          fontWeight: 700,
                          color: 'var(--text-secondary)',
                          fontSize: '0.8rem',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {index + 1}
                      </td>
                      <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {acc.name}
                      </td>
                      <td>{acc.email}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{acc.phone}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {acc.role === 'super_admin'
                          ? 'Super Admin'
                          : 'Maintenance Admin'}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            padding: '0.2rem 0.55rem',
                            borderRadius: '999px',
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            background:
                              acc.status === 'active'
                                ? 'rgba(16, 185, 129, 0.14)'
                                : 'rgba(239, 68, 68, 0.14)',
                            color:
                              acc.status === 'active' ? '#34D399' : '#F87171',
                          }}
                        >
                          {acc.status === 'active' ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {acc.role === 'super_admin' ? (
                          <span
                            style={{
                              fontSize: '0.78rem',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            Primary Owner
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="btn-ghost"
                            style={{
                              padding: '0.35rem 0.7rem',
                              fontSize: '0.76rem',
                            }}
                            onClick={() =>
                              onToggleAccountStatus &&
                              onToggleAccountStatus(acc.id)
                            }
                          >
                            {acc.status === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Resident Directory (Sorted by Apartment, Top 10 + All Users link) */}
          <div className="ph-card" style={{ padding: '1.5rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                flexWrap: 'wrap',
                gap: '0.75rem',
                marginBottom: '1.1rem',
              }}
            >
              <div>
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    letterSpacing: '0.09em',
                    color: 'var(--accent-gold)',
                    marginBottom: '0.3rem',
                  }}
                >
                  TENANT OCCUPANCY • ORDERED BY APARTMENT
                </span>
                <h2
                  style={{
                    margin: '0 0 0.25rem',
                    fontSize: '1.15rem',
                    fontWeight: 700,
                  }}
                >
                  {showAllResidents
                    ? `All Resident Users (${sortedResidents.length})`
                    : 'Resident Directory (First 10 Apartments)'}
                </h2>
                <p
                  style={{
                    margin: 0,
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  Click any resident or apartment to view all their tickets,
                  suspend access, or remove moved-out tenants.
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: '0.6rem',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                {showAllResidents && (
                  <input
                    type="text"
                    className="ph-input"
                    style={{
                      width: '210px',
                      padding: '0.45rem 0.75rem',
                      fontSize: '0.82rem',
                    }}
                    placeholder="Search unit, name, phone..."
                    value={residentSearch}
                    onChange={(e) => setResidentSearch(e.target.value)}
                  />
                )}

                <button
                  type="button"
                  className="btn-ghost"
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                  onClick={() => {
                    setShowAllResidents((prev) => !prev);
                    setResidentSearch('');
                  }}
                >
                  {showAllResidents
                    ? '← Show First 10 Apartments'
                    : `All Users (${sortedResidents.length}) →`}
                </button>
              </div>
            </div>

            {displayedResidents.length === 0 ? (
              <p
                style={{
                  fontSize: '0.86rem',
                  color: 'var(--text-secondary)',
                  margin: 0,
                }}
              >
                No resident accounts match your current view.
              </p>
            ) : (
              <div className="ph-table-wrap">
                <table className="ph-table" style={{ fontSize: '0.85rem' }}>
                  <thead>
                    <tr>
                      <th style={{ width: '40px' }}>#</th>
                      <th>Apartment</th>
                      <th>Resident Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedResidents.map((res, index) => (
                      <tr
                        key={res.id}
                        onClick={() => setSelectedResident(res)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td
                          style={{
                            fontWeight: 700,
                            color: 'var(--text-secondary)',
                            fontSize: '0.8rem',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {index + 1}
                        </td>
                        <td
                          style={{
                            fontWeight: 700,
                            color: 'var(--accent-gold)',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {res.unit}
                        </td>
                        <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                          {res.name}
                        </td>
                        <td>{res.email}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>{res.phone}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span
                            style={{
                              padding: '0.2rem 0.55rem',
                              borderRadius: '999px',
                              fontSize: '0.74rem',
                              fontWeight: 600,
                              background:
                                res.status === 'active'
                                  ? 'rgba(16, 185, 129, 0.14)'
                                  : 'rgba(239, 68, 68, 0.14)',
                              color:
                                res.status === 'active' ? '#34D399' : '#F87171',
                            }}
                          >
                            {res.status === 'active' ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td
                          style={{ whiteSpace: 'nowrap' }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div style={{ display: 'flex', gap: '0.45rem' }}>
                            <button
                              type="button"
                              className="btn-ghost"
                              style={{
                                padding: '0.35rem 0.7rem',
                                fontSize: '0.76rem',
                              }}
                              onClick={() => setSelectedResident(res)}
                            >
                              Tickets
                            </button>

                            <button
                              type="button"
                              className="btn-ghost"
                              style={{
                                padding: '0.35rem 0.7rem',
                                fontSize: '0.76rem',
                              }}
                              onClick={() =>
                                onToggleAccountStatus &&
                                onToggleAccountStatus(res.id)
                              }
                            >
                              {res.status === 'active' ? 'Suspend' : 'Activate'}
                            </button>

                            <button
                              type="button"
                              className="btn-ghost"
                              style={{
                                padding: '0.35rem 0.7rem',
                                fontSize: '0.76rem',
                                color: '#F87171',
                                borderColor: 'rgba(248, 113, 113, 0.35)',
                              }}
                              onClick={() => handleRemoveResident(res)}
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default SuperAdminOverviewPage;