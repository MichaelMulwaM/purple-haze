import React, { useMemo, useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';
import PaginationControls from '../components/PaginationControls';
import WorkspaceQuickActions from '../components/WorkspaceQuickActions';
import { formatTicketTimestamp } from '../utils/formatDate';

const PAGE_SIZE = 8;

const MONTH_TABS = [
  { key: '2026-12', label: 'DEC 2026' },
  { key: '2026-11', label: 'NOV 2026' },
  { key: '2026-10', label: 'OCT 2026' },
  { key: 'older', label: 'OLDER MONTHS' },
];

function formatReporterLabel(ticket) {
  if (ticket.source === 'Visitor') {
    return ticket.submittedBy || 'Anonymous Visitor';
  }
  const name = ticket.submittedBy || 'Resident';
  return ticket.unit ? `${name} (${ticket.unit})` : name;
}

function SuperAdminLogsPage({ tickets = [], onBackToOverview, onSignOut }) {
  const [activeMonth, setActiveMonth] = useState('2026-12');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [zoneFilter, setZoneFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [inspectedTicket, setInspectedTicket] = useState(null);
  const [showFullPhoto, setShowFullPhoto] = useState(false);

  const monthFiltered = useMemo(
    () =>
      tickets.filter((t) => {
        const ticketMonth = t.monthKey || '2026-12';
        if (activeMonth === 'older') {
          return !['2026-12', '2026-11', '2026-10'].includes(ticketMonth);
        }
        return ticketMonth === activeMonth;
      }),
    [tickets, activeMonth]
  );

  const filteredLogs = useMemo(
    () =>
      monthFiltered.filter((t) => {
        const tSource = t.source || 'Resident';
        const matchesSource = sourceFilter === 'All' || tSource === sourceFilter;
        const matchesZone = zoneFilter === 'All' || t.zone === zoneFilter;
        const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
        const q = search.trim().toLowerCase();
        const matchesSearch =
          !q ||
          (t.title || '').toLowerCase().includes(q) ||
          (t.id || '').toLowerCase().includes(q) ||
          (t.unit || '').toLowerCase().includes(q) ||
          (t.submittedBy || '').toLowerCase().includes(q) ||
          (t.submittedByEmail || '').toLowerCase().includes(q) ||
          (t.contactPhone || '').toLowerCase().includes(q);
        return matchesSource && matchesZone && matchesStatus && matchesSearch;
      }),
    [monthFiltered, sourceFilter, zoneFilter, statusFilter, search]
  );

  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredLogs.slice(start, start + PAGE_SIZE);
  }, [filteredLogs, currentPage]);

  const handleExportCsv = () => {
    const headers = [
      '#',
      'ID',
      'Source',
      'Reported By',
      'Email',
      'Zone',
      'Unit',
      'Issue',
      'Urgency',
      'Status',
      'Phone',
      'Date Submitted',
      'Month',
    ];
    const rows = filteredLogs.map((t, index) => [
      index + 1,
      t.id,
      t.source || 'Resident',
      `"${(t.submittedBy || 'Resident').replace(/"/g, '""')}"`,
      `"${(t.submittedByEmail || '').replace(/"/g, '""')}"`,
      `"${(t.zone || '').replace(/"/g, '""')}"`,
      `"${(t.unit || '').replace(/"/g, '""')}"`,
      `"${(t.title || '').replace(/"/g, '""')}"`,
      t.urgency || '',
      t.status || '',
      `"${(t.contactPhone || '').replace(/"/g, '""')}"`,
      `"${formatTicketTimestamp(t).replace(/"/g, '""')}"`,
      t.monthKey || '',
    ]);
    const csv =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csv);
    link.download = `purple-haze-logs-${activeMonth}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (inspectedTicket) {
    const isVisitor = inspectedTicket.source === 'Visitor';
    return (
      <section style={{ padding: '1.75rem 0 3.25rem' }}>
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
              ← Back to Maintenance Logs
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
                marginBottom: '0.6rem',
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
                <div className="ph-label">DATE SUBMITTED</div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  {formatTicketTimestamp(inspectedTicket)}
                </div>
              </div>
              <div>
                <div className="ph-label">REPORTED BY</div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  {formatReporterLabel(inspectedTicket)}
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

            <div style={{ marginBottom: '1rem' }}>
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

            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>
                Caretaker Note:
              </strong>{' '}
              {inspectedTicket.caretakerNote || 'None'}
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
            <div className="ph-workspace-meta">
              <span className="ph-role-pill">
                Audit Archive • Kileleshwa, Nairobi
              </span>
              <span
                style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}
              >
                {tickets.length} total records across all periods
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
              Complete Maintenance Logs
            </h1>
            <p
              style={{
                margin: '0.2rem 0 0',
                fontSize: '0.84rem',
                color: 'var(--text-secondary)',
              }}
            >
              Chronological record of all resident and visitor maintenance
              requests across Purple Haze.
            </p>
          </div>

          <WorkspaceQuickActions onSignOut={onSignOut}>
            {onBackToOverview && (
              <button
                type="button"
                className="btn-ghost"
                style={{ padding: '0.48rem 0.9rem', fontSize: '0.8rem' }}
                onClick={onBackToOverview}
              >
                ← Dashboard & KPIs
              </button>
            )}
            <button
              type="button"
              className="btn-gold"
              style={{ padding: '0.48rem 0.95rem', fontSize: '0.8rem' }}
              onClick={handleExportCsv}
            >
              Export Monthly Log (CSV)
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
              PERIOD SUBMISSIONS
            </div>
            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                marginTop: '0.2rem',
              }}
            >
              {filteredLogs.length}{' '}
              <span
                style={{
                  fontSize: '0.74rem',
                  color: 'var(--accent-gold)',
                  fontWeight: 600,
                }}
              >
                Records
              </span>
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
              RESOLVED RATE
            </div>
            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                marginTop: '0.2rem',
              }}
            >
              78.5%{' '}
              <span
                style={{
                  fontSize: '0.74rem',
                  color: '#34D399',
                  fontWeight: 600,
                }}
              >
                +4.2% vs Nov
              </span>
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
              AVG TURNAROUND
            </div>
            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                marginTop: '0.2rem',
              }}
            >
              3.8h{' '}
              <span
                style={{
                  fontSize: '0.74rem',
                  color: 'var(--text-secondary)',
                  fontWeight: 500,
                }}
              >
                Target {'<'} 5h
              </span>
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
              URGENT PENDING
            </div>
            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                marginTop: '0.2rem',
              }}
            >
              {
                tickets.filter(
                  (t) => t.urgency === 'Emergency' || t.urgency === 'High'
                ).length
              }{' '}
              <span
                style={{
                  fontSize: '0.74rem',
                  color: '#F87171',
                  fontWeight: 600,
                }}
              >
                Priority items
              </span>
            </div>
          </div>
        </div>

        {/* Archive Card & Paginated Table (Max 8 items per page) */}
        <div className="ph-card" style={{ padding: '1.35rem' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '1rem',
            }}
          >
            <div
              style={{
                fontSize: '0.82rem',
                fontWeight: 700,
                letterSpacing: '0.07em',
                color: 'var(--accent-gold)',
              }}
            >
              MONTHLY MAINTENANCE ARCHIVE ({filteredLogs.length} RECORDS)
            </div>

            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              {MONTH_TABS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  className={activeMonth === m.key ? 'btn-gold' : 'btn-ghost'}
                  style={{ padding: '0.38rem 0.75rem', fontSize: '0.75rem' }}
                  onClick={() => {
                    setActiveMonth(m.key);
                    setCurrentPage(1);
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
              gap: '0.65rem',
              marginBottom: '1rem',
            }}
          >
            <input
              type="text"
              className="ph-input"
              placeholder="Search resident, unit, ID, or issue..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
            <select
              className="ph-input"
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Sources (Residents & Visitors)</option>
              <option value="Resident">Resident Tickets</option>
              <option value="Visitor">Visitor Reports</option>
            </select>
            <select
              className="ph-input"
              value={zoneFilter}
              onChange={(e) => {
                setZoneFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Zones</option>
              <option value="Apartment / Unit (Private)">
                Apartment / Unit
              </option>
              <option value="Common Areas">Common Areas</option>
              <option value="Parking & Generator">Parking & Generator</option>
              <option value="Gym & Pool">Gym & Pool</option>
            </select>
            <select
              className="ph-input"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Needs Follow-Up">Needs Follow-Up</option>
              <option value="Solved">Solved</option>
            </select>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setSearch('');
                setSourceFilter('All');
                setZoneFilter('All');
                setStatusFilter('All');
                setCurrentPage(1);
              }}
            >
              Reset Filters
            </button>
          </div>

          <div className="ph-table-wrap">
            <table className="ph-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>#</th>
                  <th>ID</th>
                  <th>Source</th>
                  <th>Reported By / Unit</th>
                  <th>Issue Summary</th>
                  <th>Urgency</th>
                  <th>Status</th>
                  <th>Date Submitted</th>
                </tr>
              </thead>
              <tbody>
                {paginatedLogs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      style={{
                        padding: '1.2rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      No records found for this month/filter.
                    </td>
                  </tr>
                ) : (
                  paginatedLogs.map((t, index) => {
                    const isVisitor = t.source === 'Visitor';
                    return (
                      <tr
                        key={t.id}
                        onClick={() => setInspectedTicket(t)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td
                          style={{
                            fontWeight: 700,
                            color: 'var(--text-secondary)',
                            whiteSpace: 'nowrap',
                            fontSize: '0.8rem',
                          }}
                        >
                          {(currentPage - 1) * PAGE_SIZE + index + 1}
                        </td>
                        <td
                          style={{
                            fontWeight: 700,
                            color: 'var(--accent-gold)',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          #{t.id}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span
                            style={{
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              padding: '0.2rem 0.5rem',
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
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>
                            {t.submittedBy || 'Resident'}
                          </div>
                          <div
                            style={{
                              fontSize: '0.75rem',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {t.unit || t.zone}
                          </div>
                        </td>
                        <td>
                          <div className="ph-table-summary-title">
                            {t.title}{' '}
                            {(t.photoUrl || t.photoName) && (
                              <span
                                style={{
                                  fontSize: '0.72rem',
                                  color: 'var(--accent-gold)',
                                  marginLeft: '0.35rem',
                                }}
                              >
                                [Photo]
                              </span>
                            )}
                          </div>
                          <div className="ph-table-summary-sub">{t.zone}</div>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <UrgencyBadge urgency={t.urgency} />
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <StatusBadge status={t.status} />
                        </td>
                        <td
                          style={{
                            color: 'var(--text-secondary)',
                            whiteSpace: 'nowrap',
                            fontSize: '0.78rem',
                          }}
                        >
                          {formatTicketTimestamp(t)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <PaginationControls
            currentPage={currentPage}
            totalItems={filteredLogs.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
            itemLabel="records"
          />
        </div>
      </div>
    </section>
  );
}

export default SuperAdminLogsPage;