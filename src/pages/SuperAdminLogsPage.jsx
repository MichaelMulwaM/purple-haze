import React, { useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';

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

function formatTicketDate(ticket) {
  if (ticket?.createdAt) return ticket.createdAt;
  if (ticket?.createdTimestamp?.toDate) {
    return ticket.createdTimestamp.toDate().toLocaleDateString('en-KE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }
  if (ticket?.monthKey) return ticket.monthKey;
  return 'Dec 2026';
}

function classifyIssueCategory(ticket) {
  const text = `${ticket.title || ''} ${ticket.description || ''} ${ticket.zone || ''}`;
  if (/plumb|water|tap|sink|heater|leak|pipe|drain|toilet|bath/i.test(text)) {
    return 'Plumbing';
  }
  if (/light|power|generator|electrical|switch|socket|voltage|outage/i.test(text)) {
    return 'Electrical';
  }
  if (/lift|elevator|gym|pool|parking|gate/i.test(text)) {
    return 'Lifts & Gym';
  }
  return 'Others';
}

function SuperAdminLogsPage({
  tickets = [],
  accounts = [],
  onCreateAdminAccount,
  onBackToOverview,
}) {
  const [activeMonth, setActiveMonth] = useState('2026-12');
  const [sourceFilter, setSourceFilter] = useState('All'); // 'All' | 'Resident' | 'Visitor'
  const [zoneFilter, setZoneFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [inspectedTicket, setInspectedTicket] = useState(null);
  const [showFullPhoto, setShowFullPhoto] = useState(false);

  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminRole, setAdminRole] = useState('admin');
  const [adminMessage, setAdminMessage] = useState('');

  const monthFiltered = tickets.filter((t) => {
    const ticketMonth = t.monthKey || '2026-12';
    if (activeMonth === 'older') {
      return !['2026-12', '2026-11', '2026-10'].includes(ticketMonth);
    }
    return ticketMonth === activeMonth;
  });

  const filteredLogs = monthFiltered.filter((t) => {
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
  });

  const handleCreateAdmin = (e) => {
    e.preventDefault();
    if (
      !adminName.trim() ||
      !adminEmail.trim() ||
      !adminPhone.trim() ||
      adminPassword.length < 6
    ) {
      setAdminMessage(
        'Enter all fields with a password of at least 6 characters.'
      );
      return;
    }

    const newAdmin = {
      id: `STF-${Math.floor(100 + Math.random() * 900)}`,
      name: adminName.trim(),
      email: adminEmail.trim(),
      phone: adminPhone.trim(),
      password: adminPassword,
      unit: 'Facility Desk',
      role: adminRole,
      status: 'active',
    };

    if (onCreateAdminAccount) {
      onCreateAdminAccount(newAdmin);
    }
    setAdminMessage(`Created ${newAdmin.name} (${newAdmin.phone}) — ${newAdmin.email}`);
    setAdminName('');
    setAdminEmail('');
    setAdminPhone('');
    setAdminPassword('');
  };

  const handleExportCsv = () => {
    const headers = [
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
    const rows = filteredLogs.map((t) => [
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
      `"${formatTicketDate(t).replace(/"/g, '""')}"`,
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
                <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--accent-gold)' }}>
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

            <h1 style={{ margin: '0 0 1rem', fontSize: 'clamp(1.35rem, 3vw, 1.7rem)', fontWeight: 700 }}>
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
                  {formatTicketDate(inspectedTicket)}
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
                <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--accent-gold)' }}>
                  {inspectedTicket.contactPhone || 'Not provided'}
                </div>
              </div>
            </div>

            {inspectedTicket.photoUrl && (
              <div style={{ marginBottom: '1.3rem' }}>
                <div className="ph-label">ATTACHED PHOTO ({inspectedTicket.photoName})</div>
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
              <strong style={{ color: 'var(--text-primary)' }}>Caretaker Note:</strong>{' '}
              {inspectedTicket.caretakerNote || 'None'}
            </div>
          </div>
        </div>
      </section>
    );
  }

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

  const staffList = accounts.filter(
    (a) => a.role === 'admin' || a.role === 'super_admin'
  );

  return (
    <section style={{ padding: '1.75rem 0 3rem' }}>
      <div className="ph-container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.4rem',
          }}
        >
          <div>
            <span className="ph-eyebrow" style={{ marginBottom: '0.3rem' }}>
              PROPERTY OWNER RECORDS • KILELESHWA, NAIROBI
            </span>
            <h1
              style={{
                margin: 0,
                fontSize: 'clamp(1.45rem, 3vw, 1.8rem)',
                fontWeight: 700,
                letterSpacing: '-0.02em',
              }}
            >
              Complete Maintenance Logs
            </h1>
            <p
              style={{
                margin: '0.25rem 0 0',
                fontSize: '0.88rem',
                color: 'var(--text-secondary)',
              }}
            >
              Full chronological record of all resident and visitor maintenance requests across Purple Haze.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            {onBackToOverview && (
              <button
                type="button"
                className="btn-ghost"
                style={{ padding: '0.55rem 0.95rem', fontSize: '0.82rem' }}
                onClick={onBackToOverview}
              >
                ← Executive Overview
              </button>
            )}
            <button
              type="button"
              className="btn-gold"
              style={{ padding: '0.55rem 1rem', fontSize: '0.82rem' }}
              onClick={handleExportCsv}
            >
              Export Monthly Log (CSV)
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '1rem',
            marginBottom: '1.4rem',
          }}
        >
          <div className="ph-card" style={{ padding: '1.15rem' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              PERIOD SUBMISSIONS
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.2rem' }}>
              {filteredLogs.length}{' '}
              <span style={{ fontSize: '0.76rem', color: 'var(--accent-gold)', fontWeight: 600 }}>
                Records
              </span>
            </div>
          </div>

          <div className="ph-card" style={{ padding: '1.15rem' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              RESOLVED RATE
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.2rem' }}>
              78.5%{' '}
              <span style={{ fontSize: '0.76rem', color: '#34D399', fontWeight: 600 }}>
                +4.2% vs Nov
              </span>
            </div>
          </div>

          <div className="ph-card" style={{ padding: '1.15rem' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              AVG TURNAROUND
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.2rem' }}>
              3.8h{' '}
              <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                Target {'<'} 5h
              </span>
            </div>
          </div>

          <div className="ph-card" style={{ padding: '1.15rem' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              URGENT PENDING
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.2rem' }}>
              {
                tickets.filter(
                  (t) => t.urgency === 'Emergency' || t.urgency === 'High'
                ).length
              }{' '}
              <span style={{ fontSize: '0.76rem', color: '#F87171', fontWeight: 600 }}>
                Priority items
              </span>
            </div>
          </div>
        </div>

        <div className="ph-card" style={{ padding: '1.35rem', marginBottom: '1.4rem' }}>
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
                  onClick={() => setActiveMonth(m.key)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '0.65rem',
              marginBottom: '1rem',
            }}
          >
            <input
              type="text"
              className="ph-input"
              placeholder="Search resident, unit, ID, or issue..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="ph-input"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
            >
              <option value="All">All Sources (Residents & Visitors)</option>
              <option value="Resident">Resident Tickets</option>
              <option value="Visitor">Visitor Reports</option>
            </select>
            <select
              className="ph-input"
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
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
              onChange={(e) => setStatusFilter(e.target.value)}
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
              }}
            >
              Reset Filters
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table
              className="ph-table"
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left',
              }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                  }}
                >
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
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      style={{ padding: '1.2rem', color: 'var(--text-secondary)' }}
                    >
                      No records found for this month/filter.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((t) => {
                    const isVisitor = t.source === 'Visitor';
                    return (
                      <tr
                        key={t.id}
                        onClick={() => setInspectedTicket(t)}
                        style={{
                          borderBottom: '1px solid var(--border-subtle)',
                          cursor: 'pointer',
                        }}
                      >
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
                              letterSpacing: '0.04em',
                              padding: '0.2rem 0.5rem',
                              borderRadius: '999px',
                              background: isVisitor
                                ? 'rgba(212, 175, 55, 0.14)'
                                : 'rgba(139, 92, 246, 0.14)',
                              color: isVisitor ? 'var(--accent-gold)' : '#C4B5FD',
                              border: isVisitor
                                ? '1px solid rgba(212, 175, 55, 0.35)'
                                : '1px solid rgba(139, 92, 246, 0.3)',
                            }}
                          >
                            {isVisitor ? 'Visitor' : 'Resident'}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>
                            {t.submittedBy || 'Resident'}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            {t.unit || t.zone}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>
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
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                            {t.zone}
                          </div>
                        </td>
                        <td>
                          <UrgencyBadge urgency={t.urgency} />
                        </td>
                        <td>
                          <StatusBadge status={t.status} />
                        </td>
                        <td
                          style={{
                            color: 'var(--text-secondary)',
                            whiteSpace: 'nowrap',
                            fontSize: '0.78rem',
                          }}
                        >
                          {formatTicketDate(t)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.2rem',
          }}
        >
          <div className="ph-card" style={{ padding: '1.35rem' }}>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>Issue Distribution</div>
            <div
              style={{
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
                marginBottom: '1rem',
              }}
            >
              Category breakdown across Purple Haze
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
              <svg
                width="144"
                height="144"
                viewBox="0 0 144 144"
                aria-label="Issue Distribution Donut Chart"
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
                <span style={{ color: '#D4AF37' }}>●</span> Plumbing ({plumbingPct}%)
              </div>
              <div>
                <span style={{ color: '#A78BFA' }}>●</span> Electrical ({electricalPct}%)
              </div>
              <div>
                <span style={{ color: '#F59E0B' }}>●</span> Lifts & Gym ({liftsPct}%)
              </div>
              <div>
                <span style={{ color: '#34D399' }}>●</span> Others ({othersPct}%)
              </div>
            </div>
          </div>

          <div
            className="ph-card"
            style={{
              padding: '1.35rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '1rem' }}>SLA Response Metrics</div>
              <div
                style={{
                  fontSize: '0.8rem',
                  color: 'var(--text-secondary)',
                  marginBottom: '1.1rem',
                }}
              >
                Target resolution vs actual
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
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
              <strong style={{ color: 'var(--text-primary)' }}>{staffList.length}</strong>
            </div>
          </div>

          <div className="ph-card" style={{ padding: '1.35rem' }}>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>Provision Admin Account</div>
            <div
              style={{
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
                marginBottom: '0.85rem',
              }}
            >
              Create caretaker or admin accounts with login password & phone
            </div>

            <form
              onSubmit={handleCreateAdmin}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}
            >
              <input
                type="text"
                className="ph-input"
                placeholder="Admin full name"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                required
              />
              <input
                type="email"
                className="ph-input"
                placeholder="admin@purplehaze.co.ke"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                required
              />
              <input
                type="tel"
                className="ph-input"
                placeholder="+254 7XX XXX XXX"
                value={adminPhone}
                onChange={(e) => setAdminPhone(e.target.value)}
                required
              />
              <input
                type="password"
                className="ph-input"
                placeholder="Initial password (min 6 chars)"
                minLength={6}
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                required
              />
              <select
                className="ph-input"
                value={adminRole}
                onChange={(e) => setAdminRole(e.target.value)}
              >
                <option value="admin">Maintenance Admin</option>
                <option value="super_admin">Super Admin</option>
              </select>
              <button type="submit" className="btn-gold">
                Create Admin Account
              </button>
            </form>

            {adminMessage && (
              <div style={{ marginTop: '0.6rem', fontSize: '0.78rem', color: '#34D399' }}>
                {adminMessage}
              </div>
            )}

            {staffList.length > 0 && (
              <div
                style={{
                  marginTop: '0.9rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.4rem',
                }}
              >
                {staffList.map((stf) => (
                  <div
                    key={stf.id}
                    style={{
                      padding: '0.5rem 0.65rem',
                      borderRadius: '8px',
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '0.78rem',
                    }}
                  >
                    <strong>{stf.name}</strong> • {stf.phone}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default SuperAdminLogsPage;