import React, { useMemo, useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';
import PaginationControls from '../components/PaginationControls';
import WorkspaceQuickActions from '../components/WorkspaceQuickActions';
import { formatTicketTimestamp } from '../utils/formatDate';

const PAGE_SIZE = 8;

const ZONES_LIST = [
  'Apartment / Unit (Private)',
  'Common Areas',
  'Parking & Generator',
  'Gym & Pool',
];

function classifyIssueCategory(ticket) {
  const text = `${ticket.title || ''} ${ticket.description || ''} ${ticket.zone || ''}`;
  if (/plumb|water|tap|sink|heater|leak|pipe|drain|toilet|bath/i.test(text)) {
    return 'Plumbing';
  }
  if (
    /light|power|generator|electrical|switch|socket|voltage|outage/i.test(text)
  ) {
    return 'Electrical';
  }
  if (/lift|elevator|gym|pool|parking|gate/i.test(text)) {
    return 'Lifts & Gym';
  }
  return 'Others';
}

function SuperAdminOverviewPage({
  currentUser = null,
  tickets = [],
  accounts = [],
  onOpenLogs,
  onSignOut,
}) {
  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const [urgentSourceFilter, setUrgentSourceFilter] = useState('All');
  const [urgentPage, setUrgentPage] = useState(1);
  const [inspectedTicket, setInspectedTicket] = useState(null);
  const [showFullPhoto, setShowFullPhoto] = useState(false);

  const monthTickets = useMemo(
    () => tickets.filter((t) => (t.monthKey || '2026-12') === selectedMonth),
    [tickets, selectedMonth]
  );

  const openTickets = monthTickets.filter((t) => t.status !== 'Solved');

  const urgentTickets = useMemo(
    () =>
      openTickets.filter((t) => {
        const isUrgent = t.urgency === 'High' || t.urgency === 'Emergency';
        const matchesSource =
          urgentSourceFilter === 'All' ||
          (t.source || 'Resident') === urgentSourceFilter;
        return isUrgent && matchesSource;
      }),
    [openTickets, urgentSourceFilter]
  );

  const paginatedUrgent = useMemo(() => {
    const start = (urgentPage - 1) * PAGE_SIZE;
    return urgentTickets.slice(start, start + PAGE_SIZE);
  }, [urgentTickets, urgentPage]);

  const solvedCount = monthTickets.filter((t) => t.status === 'Solved').length;

  const staffCount = accounts.filter(
    (a) => a.role === 'admin' || a.role === 'super_admin'
  ).length;
  const residentCount = accounts.filter((a) => a.role === 'resident').length;

  const categoryCounts = tickets.reduce(
    (acc, t) => {
      const cat = classifyIssueCategory(t);
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    },
    { Plumbing: 0, Electrical: 0, 'Lifts & Gym': 0, Others: 0 }
  );

  const totalCategoryItems = Object.values(categoryCounts).reduce(
    (sum, n) => sum + n,
    0
  );

  const plumbingPct =
    totalCategoryItems > 0
      ? Math.round((categoryCounts.Plumbing / totalCategoryItems) * 100)
      : 40;
  const electricalPct =
    totalCategoryItems > 0
      ? Math.round((categoryCounts.Electrical / totalCategoryItems) * 100)
      : 30;
  const liftsPct =
    totalCategoryItems > 0
      ? Math.round((categoryCounts['Lifts & Gym'] / totalCategoryItems) * 100)
      : 20;
  const othersPct =
    totalCategoryItems > 0
      ? Math.max(0, 100 - plumbingPct - electricalPct - liftsPct)
      : 10;

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const seg1 = (plumbingPct / 100) * circumference;
  const seg2 = (electricalPct / 100) * circumference;
  const seg3 = (liftsPct / 100) * circumference;
  const seg4 = (othersPct / 100) * circumference;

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
              ← Back to Dashboard & KPIs
            </button>

            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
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
                    padding: '0.25rem 0.6rem',
                    borderRadius: '999px',
                    background: isVisitor
                      ? 'rgba(212, 175, 55, 0.14)'
                      : 'rgba(139, 92, 246, 0.16)',
                    color: isVisitor ? 'var(--accent-gold)' : '#C4B5FD',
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
        </div>
      </section>
    );
  }

  return (
    <section style={{ padding: '1.5rem 0 3rem' }}>
      <div className="ph-container">
        {/* Top Workspace Bar with Light Mode + Sign Out */}
        <div className="ph-workspace-topbar">
          <div>
            <div className="ph-workspace-meta">
              <span className="ph-role-pill">
                Super Admin • Property Ownership
              </span>
              <span
                style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}
              >
                {residentCount} residents • {staffCount} staff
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
              Executive KPIs, SLA performance, issue distribution, and priority
              alerts.
            </p>
          </div>

          <WorkspaceQuickActions onSignOut={onSignOut}>
            <select
              className="ph-input"
              style={{
                width: 'auto',
                padding: '0.48rem 0.8rem',
                fontSize: '0.8rem',
              }}
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(e.target.value);
                setUrgentPage(1);
              }}
              aria-label="Select reporting month"
            >
              <option value="2026-12">December 2026</option>
              <option value="2026-11">November 2026</option>
            </select>

            <button
              type="button"
              className="btn-gold"
              style={{ padding: '0.48rem 0.9rem', fontSize: '0.8rem' }}
              onClick={onOpenLogs}
            >
              All Tickets & CSV →
            </button>
          </WorkspaceQuickActions>
        </div>

        {/* 4 KPI Cards */}
        <div className="ph-kpi-grid-4">
          <div className="ph-card" style={{ padding: '1.15rem' }}>
            <div
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                color: 'var(--text-secondary)',
              }}
            >
              TOTAL LOGGED ({selectedMonth})
            </div>
            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                marginTop: '0.2rem',
              }}
            >
              {monthTickets.length}
            </div>
          </div>

          <div className="ph-card" style={{ padding: '1.15rem' }}>
            <div
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                color: 'var(--text-secondary)',
              }}
            >
              ACTIVE / OPEN TICKETS
            </div>
            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                marginTop: '0.2rem',
              }}
            >
              {openTickets.length}
            </div>
          </div>

          <div className="ph-card" style={{ padding: '1.15rem' }}>
            <div
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                color: 'var(--text-secondary)',
              }}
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
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                color: 'var(--text-secondary)',
              }}
            >
              RESOLVED TICKETS
            </div>
            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                marginTop: '0.2rem',
              }}
            >
              {solvedCount}
            </div>
          </div>
        </div>

        {/* Issue Distribution & SLA Response Metrics */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1.25rem',
            marginBottom: '1.5rem',
          }}
        >
          <div className="ph-card" style={{ padding: '1.4rem' }}>
            <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
              Issue Distribution
            </div>
            <div
              style={{
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
                marginBottom: '1rem',
              }}
            >
              Category breakdown across Purple Haze
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <svg
                width="144"
                height="144"
                viewBox="0 0 144 144"
                aria-label="Issue Distribution"
              >
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="16"
                />
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke="#D4AF37"
                  strokeWidth="16"
                  strokeDasharray={`${seg1} ${circumference}`}
                  strokeDashoffset="0"
                  transform="rotate(-90 72 72)"
                />
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke="#A78BFA"
                  strokeWidth="16"
                  strokeDasharray={`${seg2} ${circumference}`}
                  strokeDashoffset={`${-seg1}`}
                  transform="rotate(-90 72 72)"
                />
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="16"
                  strokeDasharray={`${seg3} ${circumference}`}
                  strokeDashoffset={`${-(seg1 + seg2)}`}
                  transform="rotate(-90 72 72)"
                />
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="16"
                  strokeDasharray={`${seg4} ${circumference}`}
                  strokeDashoffset={`${-(seg1 + seg2 + seg3)}`}
                  transform="rotate(-90 72 72)"
                />
              </svg>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.45rem',
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
              }}
            >
              <div>
                <span style={{ color: '#D4AF37' }}>●</span> Plumbing (
                {plumbingPct}%)
              </div>
              <div>
                <span style={{ color: '#A78BFA' }}>●</span> Electrical (
                {electricalPct}%)
              </div>
              <div>
                <span style={{ color: '#F59E0B' }}>●</span> Lifts & Gym (
                {liftsPct}%)
              </div>
              <div>
                <span style={{ color: '#34D399' }}>●</span> Others ({othersPct}
                %)
              </div>
            </div>
          </div>

          <div
            className="ph-card"
            style={{
              padding: '1.4rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                SLA Response Metrics
              </div>
              <div
                style={{
                  fontSize: '0.8rem',
                  color: 'var(--text-secondary)',
                  marginBottom: '1.1rem',
                }}
              >
                Target resolution vs actual
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.9rem',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.76rem',
                      marginBottom: '0.3rem',
                    }}
                  >
                    <span>URGENT REQUESTS ({'<'} 2 HRS)</span>
                    <strong style={{ color: 'var(--accent-gold)' }}>92%</strong>
                  </div>
                  <div
                    style={{
                      height: '6px',
                      borderRadius: '999px',
                      background: 'var(--bg-canvas)',
                    }}
                  >
                    <div
                      style={{
                        width: '92%',
                        height: '100%',
                        borderRadius: '999px',
                        background: 'var(--accent-gold)',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.76rem',
                      marginBottom: '0.3rem',
                    }}
                  >
                    <span>STANDARD APARTMENT ({'<'} 12 HRS)</span>
                    <strong style={{ color: '#A78BFA' }}>88%</strong>
                  </div>
                  <div
                    style={{
                      height: '6px',
                      borderRadius: '999px',
                      background: 'var(--bg-canvas)',
                    }}
                  >
                    <div
                      style={{
                        width: '88%',
                        height: '100%',
                        borderRadius: '999px',
                        background: '#A78BFA',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.76rem',
                      marginBottom: '0.3rem',
                    }}
                  >
                    <span>COMMON AMENITIES ({'<'} 24 HRS)</span>
                    <strong>96%</strong>
                  </div>
                  <div
                    style={{
                      height: '6px',
                      borderRadius: '999px',
                      background: 'var(--bg-canvas)',
                    }}
                  >
                    <div
                      style={{
                        width: '96%',
                        height: '100%',
                        borderRadius: '999px',
                        background: '#94A3B8',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: '1rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid var(--border-subtle)',
                fontSize: '0.76rem',
                color: 'var(--text-secondary)',
              }}
            >
              REGISTERED STAFF ACCOUNTS:{' '}
              <strong style={{ color: 'var(--text-primary)' }}>
                {staffCount}
              </strong>
            </div>
          </div>
        </div>

        {/* Zone Breakdown & Paginated Urgent Queue (Max 8 items) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '1.25rem',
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
                Open High & Emergency Queue ({urgentTickets.length})
              </h2>
              <select
                className="ph-input"
                style={{
                  width: 'auto',
                  padding: '0.35rem 0.65rem',
                  fontSize: '0.78rem',
                }}
                value={urgentSourceFilter}
                onChange={(e) => {
                  setUrgentSourceFilter(e.target.value);
                  setUrgentPage(1);
                }}
              >
                <option value="All">All Sources</option>
                <option value="Resident">Residents</option>
                <option value="Visitor">Visitors</option>
              </select>
            </div>

            {paginatedUrgent.length === 0 ? (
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
                {paginatedUrgent.map((t, index) => {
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
                              color: 'var(--accent-gold)',
                              marginRight: '0.4rem',
                            }}
                          >
                            #{(urgentPage - 1) * PAGE_SIZE + index + 1}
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
                          - {formatTicketTimestamp(t)}
                        </span>
                        <StatusBadge status={t.status} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <PaginationControls
              currentPage={urgentPage}
              totalItems={urgentTickets.length}
              pageSize={PAGE_SIZE}
              onPageChange={setUrgentPage}
              itemLabel="urgent tickets"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default SuperAdminOverviewPage;