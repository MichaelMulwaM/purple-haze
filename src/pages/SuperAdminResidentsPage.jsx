import React, { useMemo, useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';
import PaginationControls from '../components/PaginationControls';
import WorkspaceQuickActions from '../components/WorkspaceQuickActions';
import { formatTicketTimestamp } from '../utils/formatDate';

const PAGE_SIZE = 8;

function SuperAdminResidentsPage({
  tickets = [],
  accounts = [],
  onToggleAccountStatus,
  onDeleteResidentAccount,
  onSignOut,
}) {
  const [residentSearch, setResidentSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedResident, setSelectedResident] = useState(null);
  const [residentTicketsPage, setResidentTicketsPage] = useState(1);

  const sortedResidents = useMemo(() => {
    const q = residentSearch.trim().toLowerCase();
    return accounts
      .filter((acc) => acc.role === 'resident')
      .sort((a, b) =>
        (a.unit || '').localeCompare(b.unit || '', undefined, {
          numeric: true,
          sensitivity: 'base',
        })
      )
      .filter(
        (res) =>
          !q ||
          (res.unit || '').toLowerCase().includes(q) ||
          (res.name || '').toLowerCase().includes(q) ||
          (res.email || '').toLowerCase().includes(q) ||
          (res.phone || '').toLowerCase().includes(q)
      );
  }, [accounts, residentSearch]);

  const paginatedResidents = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return sortedResidents.slice(start, start + PAGE_SIZE);
  }, [sortedResidents, currentPage]);

  const handleRemoveResident = (res) => {
    if (!onDeleteResidentAccount) return;
    const confirmed = window.confirm(
      `Remove ${res.name} (${res.unit}) from the resident directory? Their past maintenance tickets will remain in the logs.`
    );
    if (confirmed) {
      onDeleteResidentAccount(res.id);
      if (selectedResident?.id === res.id) {
        setSelectedResident(null);
      }
    }
  };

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

    const paginatedResTickets = residentTickets.slice(
      (residentTicketsPage - 1) * PAGE_SIZE,
      residentTicketsPage * PAGE_SIZE
    );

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
              onClick={() => {
                setSelectedResident(null);
                setResidentTicketsPage(1);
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
              ← Back to Residents Directory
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
                fontSize: '0.78rem',
                fontWeight: 700,
                color: 'var(--accent-gold)',
              }}
            >
              {selectedResident.unit}
            </div>
            <h1
              style={{
                margin: '0.2rem 0 0.35rem',
                fontSize: '1.45rem',
                fontWeight: 700,
              }}
            >
              {selectedResident.name}
            </h1>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {selectedResident.email} • {selectedResident.phone}
            </div>
          </div>

          <div className="ph-card" style={{ padding: '1.4rem' }}>
            <h2 style={{ margin: '0 0 1rem', fontSize: '1.1rem', fontWeight: 700 }}>
              Tickets Logged by {selectedResident.name} ({residentTickets.length})
            </h2>

            {paginatedResTickets.length === 0 ? (
              <p
                style={{
                  margin: 0,
                  fontSize: '0.86rem',
                  color: 'var(--text-secondary)',
                }}
              >
                No maintenance tickets recorded for this resident yet.
              </p>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                }}
              >
                {paginatedResTickets.map((t, index) => (
                  <div
                    key={t.id}
                    style={{
                      padding: '0.9rem 1rem',
                      borderRadius: '10px',
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-canvas)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                        marginBottom: '0.3rem',
                      }}
                    >
                      <div>
                        <strong
                          style={{
                            color: 'var(--accent-gold)',
                            marginRight: '0.45rem',
                          }}
                        >
                          #{(residentTicketsPage - 1) * PAGE_SIZE + index + 1} •{' '}
                          {t.id}
                        </strong>
                        <strong>{t.title}</strong>
                      </div>
                      <div style={{ display: 'flex', gap: '0.45rem' }}>
                        <UrgencyBadge urgency={t.urgency} />
                        <StatusBadge status={t.status} />
                      </div>
                    </div>
                    <div
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {t.zone} • Logged {formatTicketTimestamp(t)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <PaginationControls
              currentPage={residentTicketsPage}
              totalItems={residentTickets.length}
              pageSize={PAGE_SIZE}
              onPageChange={setResidentTicketsPage}
              itemLabel="tickets"
            />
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
                Tenant Occupancy • Ordered by Apartment
              </span>
              <span
                style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}
              >
                {sortedResidents.length} registered residents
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
              Residents Directory
            </h1>
            <p
              style={{
                margin: '0.2rem 0 0',
                fontSize: '0.84rem',
                color: 'var(--text-secondary)',
              }}
            >
              Inspect tenant maintenance history, suspend portal access, or
              remove moved-out tenants.
            </p>
          </div>

          <WorkspaceQuickActions onSignOut={onSignOut} />
        </div>

        <div className="ph-card" style={{ padding: '1.5rem' }}>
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
            <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>
              Registered Apartments ({sortedResidents.length})
            </h2>

            <input
              type="text"
              className="ph-input"
              style={{
                width: '230px',
                padding: '0.45rem 0.75rem',
                fontSize: '0.82rem',
              }}
              placeholder="Search unit, name, phone..."
              value={residentSearch}
              onChange={(e) => {
                setResidentSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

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
                {paginatedResidents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      style={{
                        padding: '1.2rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      No residents match your search.
                    </td>
                  </tr>
                ) : (
                  paginatedResidents.map((res, index) => (
                    <tr
                      key={res.id}
                      onClick={() => {
                        setSelectedResident(res);
                        setResidentTicketsPage(1);
                      }}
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
                        {(currentPage - 1) * PAGE_SIZE + index + 1}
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
                            onClick={() => {
                              setSelectedResident(res);
                              setResidentTicketsPage(1);
                            }}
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
                  ))
                )}
              </tbody>
            </table>
          </div>

          <PaginationControls
            currentPage={currentPage}
            totalItems={sortedResidents.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
            itemLabel="residents"
          />
        </div>
      </div>
    </section>
  );
}

export default SuperAdminResidentsPage;