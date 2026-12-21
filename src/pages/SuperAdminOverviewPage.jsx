import React, { useMemo, useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';
import PaginationControls from '../components/PaginationControls';
import { formatTicketTimestamp } from '../utils/formatDate';

const PAGE_SIZE = 8;

function SuperAdminOverviewPage({
  currentUser = null,
  tickets = [],
  accounts = [],
  inspectedTicketId: controlledId,
  onInspectTicket,
  onOpenLogs,
}) {
  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const [urgentSourceFilter, setUrgentSourceFilter] = useState('All');
  const [urgentPage, setUrgentPage] = useState(1);
  const [internalInspectedId, setInternalInspectedId] = useState(null);
  const [showFullPhoto, setShowFullPhoto] = useState(false);

  const activeInspectedId =
    controlledId !== undefined ? controlledId : internalInspectedId;

  const setInspectedTicketId = (id) => {
    setInternalInspectedId(id);
    if (onInspectTicket) onInspectTicket(id);
  };

  const inspectedTicket = useMemo(
    () =>
      activeInspectedId
        ? tickets.find((t) => t.id === activeInspectedId) || null
        : null,
    [tickets, activeInspectedId]
  );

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

  if (inspectedTicket) {
    const isVisitor = inspectedTicket.source === 'Visitor';
    return (
      <section style={{ padding: '1.75rem 0 3rem' }}>
        <div className="ph-container" style={{ maxWidth: '880px' }}>
          <button
            type="button"
            className="btn-ghost"
            style={{ marginBottom: '1rem' }}
            onClick={() => {
              setInspectedTicketId(null);
              setShowFullPhoto(false);
            }}
          >
            ← Back to Dashboard & KPIs
          </button>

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
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <strong style={{ color: 'var(--accent-gold)', fontSize: '1.1rem' }}>
                  #{inspectedTicket.id}
                </strong>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '0.2rem 0.55rem',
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

            <h1 style={{ margin: '0 0 1rem', fontSize: '1.5rem' }}>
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
                marginBottom: '1.2rem',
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
                  {inspectedTicket.submittedBy || 'Resident'} ({inspectedTicket.unit})
                </div>
              </div>
              <div>
                <div className="ph-label">APPOINTMENT</div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  {inspectedTicket.scheduledDate
                    ? `${inspectedTicket.scheduledDate} ${inspectedTicket.scheduledTime || ''}`
                    : 'Not scheduled'}
                </div>
              </div>
              {inspectedTicket.counterDate && (
                <div>
                  <div className="ph-label">COUNTER PROPOSAL</div>
                  <div
                    style={{
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: 'var(--accent-gold)',
                    }}
                  >
                    {inspectedTicket.counterDate}{' '}
                    {inspectedTicket.counterTime || ''}
                  </div>
                </div>
              )}
            </div>

            {inspectedTicket.photoUrl && (
              <div style={{ marginBottom: '1.25rem' }}>
                <div className="ph-label">
                  ATTACHED PHOTO ({inspectedTicket.photoName || 'Uploaded image'})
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
                      maxHeight: showFullPhoto ? 'none' : '150px',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.6rem 0.9rem',
                      background: 'rgba(9, 11, 16, 0.85)',
                    }}
                  >
                    <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                      {inspectedTicket.photoName || 'Ticket Photo'}
                    </span>
                    <button
                      type="button"
                      className="btn-gold"
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.74rem' }}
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
        <div className="ph-workspace-topbar">
          <div>
            <span className="ph-role-pill">Super Admin • Property Ownership</span>
            <h1 style={{ margin: '0.35rem 0 0', fontSize: '1.5rem' }}>
              Welcome back, {currentUser?.name || 'Property Owner'}
            </h1>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {residentCount} residents • {staffCount} staff
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <select
              className="ph-input"
              style={{ width: 'auto', padding: '0.45rem 0.8rem', fontSize: '0.8rem' }}
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(e.target.value);
                setUrgentPage(1);
              }}
            >
              <option value="2026-12">December 2026</option>
              <option value="2026-11">November 2026</option>
            </select>
            <button type="button" className="btn-gold" onClick={onOpenLogs}>
              All Tickets & CSV →
            </button>
          </div>
        </div>

        <div className="ph-kpi-grid-4">
          <div className="ph-card" style={{ padding: '1.15rem' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              TOTAL LOGGED ({selectedMonth})
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>
              {monthTickets.length}
            </div>
          </div>
          <div className="ph-card" style={{ padding: '1.15rem' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              OPEN TICKETS
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>
              {openTickets.length}
            </div>
          </div>
          <div className="ph-card" style={{ padding: '1.15rem' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              HIGH / EMERGENCY
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent-gold)' }}>
              {urgentTickets.length}
            </div>
          </div>
          <div className="ph-card" style={{ padding: '1.15rem' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              SOLVED
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{solvedCount}</div>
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
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
              Open High & Emergency Queue ({urgentTickets.length})
            </h2>
            <select
              className="ph-input"
              style={{ width: 'auto', padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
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
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              No urgent open tickets match this filter.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              {paginatedUrgent.map((t, index) => (
                <div
                  key={t.id}
                  onClick={() => {
                    setInspectedTicketId(t.id);
                    setShowFullPhoto(false);
                  }}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-subtle)',
                    background: 'var(--bg-canvas)',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <strong>
                      #{(urgentPage - 1) * PAGE_SIZE + index + 1} • {t.id} • {t.title}
                    </strong>
                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                      <UrgencyBadge urgency={t.urgency} />
                      <StatusBadge status={t.status} />
                    </div>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    {t.submittedBy || 'Resident'} ({t.unit || t.zone}) •{' '}
                    {formatTicketTimestamp(t)}
                  </div>
                </div>
              ))}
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
    </section>
  );
}

export default SuperAdminOverviewPage;