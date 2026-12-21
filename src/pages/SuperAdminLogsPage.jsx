import React, { useMemo, useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';
import PaginationControls from '../components/PaginationControls';
import { formatTicketTimestamp } from '../utils/formatDate';

const PAGE_SIZE = 8;

const MONTH_TABS = [
  { key: '2026-12', label: 'DEC 2026' },
  { key: '2026-11', label: 'NOV 2026' },
  { key: '2026-10', label: 'OCT 2026' },
  { key: 'older', label: 'OLDER MONTHS' },
  { key: 'archived', label: 'ARCHIVED HISTORY' },
];

function SuperAdminLogsPage({
  tickets = [],
  archivedTickets = [],
  inspectedTicketId: controlledId,
  onInspectTicket,
  onBackToOverview,
}) {
  const [activeMonth, setActiveMonth] = useState('2026-12');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [zoneFilter, setZoneFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [internalInspectedId, setInternalInspectedId] = useState(null);
  const [showFullPhoto, setShowFullPhoto] = useState(false);

  const activeInspectedId =
    controlledId !== undefined ? controlledId : internalInspectedId;

  const setInspectedTicketId = (id) => {
    setInternalInspectedId(id);
    if (onInspectTicket) onInspectTicket(id);
  };

  const isArchivedTab = activeMonth === 'archived';
  const allPool = useMemo(
    () => [...tickets, ...archivedTickets],
    [tickets, archivedTickets]
  );

  const inspectedTicket = useMemo(
    () =>
      activeInspectedId
        ? allPool.find((t) => t.id === activeInspectedId) || null
        : null,
    [allPool, activeInspectedId]
  );

  const baseList = useMemo(() => {
    if (isArchivedTab) return archivedTickets;
    return tickets.filter((t) => {
      const ticketMonth = t.monthKey || '2026-12';
      if (activeMonth === 'older') {
        return !['2026-12', '2026-11', '2026-10'].includes(ticketMonth);
      }
      return ticketMonth === activeMonth;
    });
  }, [tickets, archivedTickets, activeMonth, isArchivedTab]);

  const filteredLogs = useMemo(() => {
    return baseList.filter((t) => {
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
        (t.archivedFromUnit || '').toLowerCase().includes(q);
      return matchesSource && matchesZone && matchesStatus && matchesSearch;
    });
  }, [baseList, sourceFilter, zoneFilter, statusFilter, search]);

  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredLogs.slice(start, start + PAGE_SIZE);
  }, [filteredLogs, currentPage]);

  const handleExportCsv = () => {
    const headers = [
      '#',
      'ID',
      'Source',
      'Zone',
      'Unit',
      'Issue',
      'Urgency',
      'Status',
      'Date Submitted',
      'Month',
    ];
    const rows = filteredLogs.map((t, index) => [
      index + 1,
      t.id,
      t.source || 'Resident',
      `"${(t.zone || '').replace(/"/g, '""')}"`,
      `"${(t.unit || t.archivedFromUnit || '').replace(/"/g, '""')}"`,
      `"${(t.title || '').replace(/"/g, '""')}"`,
      t.urgency || '',
      t.status || '',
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
          <button
            type="button"
            className="btn-ghost"
            style={{ marginBottom: '1rem' }}
            onClick={() => {
              setInspectedTicketId(null);
              setShowFullPhoto(false);
            }}
          >
            ← Back to Maintenance Logs
          </button>

          <div className="ph-card" style={{ padding: '1.65rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.5rem',
                marginBottom: '0.6rem',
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
                <div className="ph-label">DATE SUBMITTED</div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  {formatTicketTimestamp(inspectedTicket)}
                </div>
              </div>
              <div>
                <div className="ph-label">UNIT / ZONE</div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  {inspectedTicket.archivedFromUnit ||
                    inspectedTicket.unit ||
                    inspectedTicket.zone}
                </div>
              </div>
              <div>
                <div className="ph-label">REPORTED BY</div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  {inspectedTicket.submittedBy || 'Resident'}
                </div>
              </div>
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
            <span className="ph-role-pill">Audit Archive • Kileleshwa</span>
            <h1 style={{ margin: '0.35rem 0 0', fontSize: '1.5rem' }}>
              Complete Maintenance Logs
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            {onBackToOverview && (
              <button
                type="button"
                className="btn-ghost"
                onClick={onBackToOverview}
              >
                ← Dashboard & KPIs
              </button>
            )}
            <button type="button" className="btn-gold" onClick={handleExportCsv}>
              Export CSV
            </button>
          </div>
        </div>

        <div className="ph-card" style={{ padding: '1.35rem' }}>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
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
                {m.key === 'archived' ? ` (${archivedTickets.length})` : ''}
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '0.65rem',
              marginBottom: '1rem',
            }}
          >
            <input
              type="text"
              className="ph-input"
              placeholder="Search ID, unit, or issue..."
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
              <option value="All">All Sources</option>
              <option value="Resident">Resident</option>
              <option value="Visitor">Visitor</option>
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
              <option value="Apartment / Unit (Private)">Apartment / Unit</option>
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
              <option value="Reopened">Reopened</option>
              <option value="Solved">Solved</option>
            </select>
          </div>

          <div className="ph-table-wrap">
            <table className="ph-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>ID</th>
                  <th>Unit / Zone</th>
                  <th>Issue</th>
                  <th>Urgency</th>
                  <th>Status</th>
                  <th>{isArchivedTab ? 'Archived At' : 'Date Submitted'}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>
                      No records found for this tab/filter.
                    </td>
                  </tr>
                ) : (
                  paginatedLogs.map((t, idx) => (
                    <tr
                      key={`${t.id}-${idx}`}
                      onClick={() => {
                        setInspectedTicketId(t.id);
                        setShowFullPhoto(false);
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>{(currentPage - 1) * PAGE_SIZE + idx + 1}</td>
                      <td style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>
                        #{t.id}
                      </td>
                      <td>{t.archivedFromUnit || t.unit || t.zone}</td>
                      <td>
                        {t.title}
                        {(t.photoUrl || t.photoName) && (
                          <span
                            style={{
                              fontSize: '0.7rem',
                              color: 'var(--accent-gold)',
                              marginLeft: '0.35rem',
                            }}
                          >
                            [Photo]
                          </span>
                        )}
                      </td>
                      <td><UrgencyBadge urgency={t.urgency} /></td>
                      <td><StatusBadge status={t.status} /></td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {isArchivedTab && t.archivedAt
                          ? new Date(t.archivedAt).toLocaleDateString('en-KE')
                          : formatTicketTimestamp(t)}
                      </td>
                    </tr>
                  ))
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