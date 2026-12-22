import React, { useEffect, useMemo, useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';
import PaginationControls from '../components/PaginationControls';
import SchedulePicker from '../components/SchedulePicker';
import { formatTicketTimestamp } from '../utils/formatDate';

const PAGE_SIZE = 8;
const STATUS_OPTIONS = [
  'Pending',
  'In Progress',
  'Needs Follow-Up',
  'Reopened',
  'Solved',
];

function formatCreatorMeta(ticket) {
  const author =
    ticket?.submittedBy ||
    (ticket?.source === 'Visitor' ? 'Anonymous Visitor' : 'Resident');
  const sourceLabel =
    ticket?.source === 'Visitor'
      ? 'Visitor'
      : ticket?.unit && ticket.unit !== 'Shared Area'
      ? `Resident • ${ticket.unit}`
      : 'Portal';
  return `${author} (${sourceLabel})`;
}

function MaintenanceAdminPage({
  currentUser = null,
  tickets = [],
  accounts = [],
  selectedId: controlledSelectedId,
  onSelectTicket,
  onUpdateTicket,
  onApproveResident,
  viewMode: controlledViewMode,
  onViewModeChange,
}) {
  const [internalViewMode, setInternalViewMode] = useState('queue');
  const viewMode = controlledViewMode || internalViewMode;

  const [internalSelectedId, setInternalSelectedId] = useState(null);
  const selectedId =
    controlledSelectedId !== undefined ? controlledSelectedId : internalSelectedId;

  const setSelectedId = (id) => {
    setInternalSelectedId(id);
    if (onSelectTicket) onSelectTicket(id);
  };

  const setViewMode = (nextMode) => {
    setInternalViewMode(nextMode);
    setSelectedResidentId(null);
    setCurrentPage(1);
    if (onViewModeChange) onViewModeChange(nextMode);
  };

  const [monthFilter, setMonthFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedResidentId, setSelectedResidentId] = useState(null);
  const [showFullPhoto, setShowFullPhoto] = useState(false);

  const [statusDraft, setStatusDraft] = useState('Pending');
  const [noteDraft, setNoteDraft] = useState('');
  const [caretakerCommentDraft, setCaretakerCommentDraft] = useState('');
  const [counterDate, setCounterDate] = useState('');
  const [counterTime, setCounterTime] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [saving, setSaving] = useState(false);

  const availableMonths = useMemo(
    () => Array.from(new Set(tickets.map((t) => t.monthKey || '2026-12'))),
    [tickets]
  );

  const residents = useMemo(
    () => accounts.filter((a) => a.role === 'resident'),
    [accounts]
  );

  const selectedTicket = useMemo(
    () => (selectedId ? tickets.find((t) => t.id === selectedId) || null : null),
    [tickets, selectedId]
  );

  const selectedResident = useMemo(
    () =>
      selectedResidentId
        ? residents.find((r) => r.id === selectedResidentId) || null
        : null,
    [residents, selectedResidentId]
  );

  useEffect(() => {
    if (!selectedTicket) return;
    setStatusDraft(selectedTicket.status || 'Pending');
    setNoteDraft(selectedTicket.caretakerNote || '');
    setCounterDate(selectedTicket.counterDate || '');
    setCounterTime(selectedTicket.counterTime || '');
    setCaretakerCommentDraft('');
    setShowFullPhoto(false);
    setErrorMsg('');
    setSavedNotice('');
  }, [selectedTicket?.id]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (viewMode === 'queue' && t.status === 'Solved') return false;
      if (viewMode === 'solved' && t.status !== 'Solved') return false;
      if (viewMode === 'visitors' && t.source !== 'Visitor') return false;
      if (
        viewMode === 'all' &&
        monthFilter !== 'All' &&
        (t.monthKey || '2026-12') !== monthFilter
      ) {
        return false;
      }
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        (t.title || '').toLowerCase().includes(q) ||
        (t.id || '').toLowerCase().includes(q) ||
        (t.unit || '').toLowerCase().includes(q) ||
        (t.submittedBy || '').toLowerCase().includes(q)
      );
    });
  }, [tickets, viewMode, monthFilter, search]);

  const paginatedTickets = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredTickets.slice(start, start + PAGE_SIZE);
  }, [filteredTickets, currentPage]);

  const handleSaveUpdate = async (e) => {
    e.preventDefault();
    if (!selectedTicket || saving) return;
    setErrorMsg('');
    setSavedNotice('');

    const trimmedComment = caretakerCommentDraft.trim();
    if (statusDraft === 'Solved' && !trimmedComment) {
      setErrorMsg(
        'You must add an Admin comment before marking a ticket as Solved.'
      );
      return;
    }

    const caretakerName = currentUser?.name || currentUser?.email || 'Caretaker';
    const updates = {
      status: statusDraft,
      caretakerNote: noteDraft.trim(),
      counterDate: counterDate || null,
      counterTime: counterTime || null,
      lastUpdatedBy: caretakerName,
    };

    if (trimmedComment) {
      updates.newFollowUpEntry = {
        author: caretakerName,
        authorRole: 'caretaker',
        note: trimmedComment,
        createdAt: new Date().toLocaleDateString('en-KE', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
      };
    }

    setSaving(true);
    try {
      await onUpdateTicket?.(selectedTicket.id, updates);
      setCaretakerCommentDraft('');
      setSavedNotice(`Updated #${selectedTicket.id} (${statusDraft}).`);
    } catch (err) {
      setErrorMsg(
        err?.code === 'permission-denied'
          ? 'Missing or insufficient permissions to update this ticket.'
          : err?.message || 'Could not save update.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (selectedTicket) {
    return (
      <section style={{ padding: '1.75rem 0 3.25rem' }}>
        <div className="ph-container" style={{ maxWidth: '880px' }}>
          <button
            type="button"
            className="btn-ghost"
            style={{ marginBottom: '1rem' }}
            onClick={() => {
              setSelectedId(null);
              setShowFullPhoto(false);
            }}
          >
            ← Back to Maintenance Queue
          </button>

          <div className="ph-card" style={{ padding: '1.6rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <strong style={{ color: 'var(--accent-gold)' }}>
                #{selectedTicket.id} • {selectedTicket.unit} (
                {selectedTicket.source || 'Resident'})
              </strong>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <UrgencyBadge urgency={selectedTicket.urgency} />
                <StatusBadge status={selectedTicket.status} />
              </div>
            </div>

            <h2 style={{ margin: '0.4rem 0 0.35rem' }}>{selectedTicket.title}</h2>
            <div
              style={{
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
                marginBottom: '0.85rem',
              }}
            >
              Created by <strong>{formatCreatorMeta(selectedTicket)}</strong> •
              Logged <strong>{formatTicketTimestamp(selectedTicket)}</strong>
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {selectedTicket.description}
            </p>

            {selectedTicket.photoUrl && (
              <div style={{ marginBottom: '1.2rem' }}>
                <div className="ph-label">
                  ATTACHED PHOTO ({selectedTicket.photoName || 'Uploaded image'})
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
                    src={selectedTicket.photoUrl}
                    alt={selectedTicket.title}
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
                      {selectedTicket.photoName || 'Ticket Photo'}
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

            {selectedTicket.scheduledDate && (
              <div
                style={{
                  padding: '0.75rem 1rem',
                  borderRadius: '8px',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-gold)',
                  marginBottom: '1rem',
                  fontSize: '0.84rem',
                }}
              >
                Resident Preferred Appointment:{' '}
                <strong>
                  {selectedTicket.scheduledDate}{' '}
                  {selectedTicket.scheduledTime || ''}
                </strong>
              </div>
            )}

            <form
              onSubmit={handleSaveUpdate}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.9rem',
                padding: '1.1rem',
                borderRadius: '12px',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div>
                <label className="ph-label">STATUS</label>
                <select
                  className="ph-input"
                  value={statusDraft}
                  onChange={(e) => setStatusDraft(e.target.value)}
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <SchedulePicker
                dateLabel="COUNTER APPOINTMENT DATE"
                timeLabel="COUNTER APPOINTMENT TIME"
                dateValue={counterDate}
                timeValue={counterTime}
                onDateChange={setCounterDate}
                onTimeChange={setCounterTime}
              />

              <div>
                <label className="ph-label">INTERNAL NOTE</label>
                <textarea
                  rows={2}
                  className="ph-input"
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                />
              </div>

              {Array.isArray(selectedTicket.followUps) &&
                selectedTicket.followUps.length > 0 && (
                  <div>
                    <div className="ph-label" style={{ color: '#A78BFA' }}>
                      ↳ CONVERSATION & UPDATES ({selectedTicket.followUps.length})
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.5rem',
                      }}
                    >
                      {selectedTicket.followUps.map((fu, idx) => {
                        const isCaretaker =
                          fu.authorRole === 'caretaker' ||
                          fu.authorRole === 'admin' ||
                          fu.authorRole === 'super_admin';
                        return (
                          <div
                            key={idx}
                            style={{
                              padding: '0.75rem 0.9rem',
                              borderRadius: '8px',
                              borderLeft: isCaretaker
                                ? '3px solid var(--accent-gold)'
                                : '3px solid #A78BFA',
                              background: isCaretaker
                                ? 'rgba(212, 175, 55, 0.08)'
                                : 'rgba(139, 92, 246, 0.08)',
                              fontSize: '0.85rem',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                fontSize: '0.74rem',
                                marginBottom: '0.2rem',
                              }}
                            >
                              <strong
                                style={{
                                  color: isCaretaker
                                    ? 'var(--accent-gold)'
                                    : '#C4B5FD',
                                }}
                              >
                                {isCaretaker ? 'CARETAKER' : 'RESIDENT'} •{' '}
                                {fu.author}
                                {fu.reopened ? ' (Reopened)' : ''}
                              </strong>
                              <span style={{ color: 'var(--text-secondary)' }}>
                                {fu.createdAt}
                              </span>
                            </div>
                            <div>{fu.note}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              <div>
                <label className="ph-label">
                  ADMIN COMMENT{' '}
                  {statusDraft === 'Solved' ? '(REQUIRED TO SOLVE)' : ''}
                </label>
                <input
                  type="text"
                  className="ph-input"
                  placeholder="Describe the action taken or resolution..."
                  value={caretakerCommentDraft}
                  onChange={(e) => setCaretakerCommentDraft(e.target.value)}
                />
              </div>

              {errorMsg && (
                <div
                  style={{
                    color: '#FCA5A5',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                  }}
                >
                  {errorMsg}
                </div>
              )}
              {savedNotice && (
                <div style={{ color: '#34D399', fontSize: '0.82rem' }}>
                  {savedNotice}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn-gold" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Update'}
                </button>
              </div>
            </form>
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
            <span className="ph-role-pill">Caretaker Desk • Kileleshwa</span>
            <h1 style={{ margin: '0.35rem 0 0', fontSize: '1.5rem' }}>
              Maintenance Admin Portal
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {['queue', 'visitors', 'residents', 'solved', 'all'].map((m) => (
              <button
                key={m}
                type="button"
                className={viewMode === m ? 'btn-gold' : 'btn-ghost'}
                style={{
                  padding: '0.42rem 0.8rem',
                  fontSize: '0.78rem',
                  textTransform: 'capitalize',
                }}
                onClick={() => setViewMode(m)}
              >
                {m === 'queue' ? 'Open Queue' : m}
              </button>
            ))}
          </div>
        </div>

        {viewMode === 'residents' ? (
          <div className="ph-card" style={{ padding: '1.25rem' }}>
            {selectedResident ? (
              <>
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ marginBottom: '1rem' }}
                  onClick={() => setSelectedResidentId(null)}
                >
                  ← Back to Residents
                </button>
                <h2 style={{ margin: '0 0 0.75rem' }}>
                  {selectedResident.name} ({selectedResident.unit})
                </h2>
                <div className="ph-table-wrap">
                  <table className="ph-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Status</th>
                        <th>Logged</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tickets
                        .filter((t) => t.unit === selectedResident.unit)
                        .map((t) => (
                          <tr
                            key={t.id}
                            onClick={() => setSelectedId(t.id)}
                            style={{ cursor: 'pointer' }}
                          >
                            <td style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>
                              #{t.id}
                            </td>
                            <td>{t.title}</td>
                            <td><StatusBadge status={t.status} /></td>
                            <td>{formatTicketTimestamp(t)}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="ph-table-wrap">
                <table className="ph-table">
                  <thead>
                    <tr>
                      <th>Resident</th>
                      <th>Unit</th>
                      <th>Email</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {residents.map((r) => (
                      <tr
                        key={r.id}
                        onClick={() => setSelectedResidentId(r.id)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td style={{ fontWeight: 600 }}>{r.name}</td>
                        <td>{r.unit}</td>
                        <td>{r.email}</td>
                        <td>{r.status}</td>
                        <td>
                          {r.status === 'pending_approval' ? (
                            <button
                              type="button"
                              className="btn-gold"
                              style={{ padding: '0.3rem 0.65rem', fontSize: '0.75rem' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                onApproveResident?.(r.id);
                              }}
                            >
                              Approve
                            </button>
                          ) : (
                            <span style={{ fontSize: '0.75rem', color: '#34D399' }}>
                              Approved
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="ph-card" style={{ padding: '1.25rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.75rem',
                marginBottom: '1rem',
              }}
            >
              <input
                type="text"
                className="ph-input"
                style={{ width: '240px', padding: '0.45rem 0.75rem', fontSize: '0.82rem' }}
                placeholder="Search ID, title, unit, or creator..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
              {viewMode === 'all' && (
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className={monthFilter === 'All' ? 'btn-gold' : 'btn-ghost'}
                    style={{ padding: '0.32rem 0.65rem', fontSize: '0.74rem' }}
                    onClick={() => setMonthFilter('All')}
                  >
                    All Months
                  </button>
                  {availableMonths.map((mk) => (
                    <button
                      key={mk}
                      type="button"
                      className={monthFilter === mk ? 'btn-gold' : 'btn-ghost'}
                      style={{ padding: '0.32rem 0.65rem', fontSize: '0.74rem' }}
                      onClick={() => setMonthFilter(mk)}
                    >
                      {mk}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="ph-table-wrap">
              <table className="ph-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>ID</th>
                    <th>Unit / Zone</th>
                    <th>Issue</th>
                    <th>Logged</th>
                    <th>Urgency</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedTickets.map((t, idx) => (
                    <tr
                      key={t.id}
                      onClick={() => {
                        setSelectedId(t.id);
                        setShowFullPhoto(false);
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>{(currentPage - 1) * PAGE_SIZE + idx + 1}</td>
                      <td style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>
                        #{t.id}
                      </td>
                      <td>{t.unit || t.zone}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>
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
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                          {formatCreatorMeta(t)}
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {formatTicketTimestamp(t)}
                      </td>
                      <td><UrgencyBadge urgency={t.urgency} /></td>
                      <td><StatusBadge status={t.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <PaginationControls
              currentPage={currentPage}
              totalItems={filteredTickets.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
              itemLabel="tickets"
            />
          </div>
        )}
      </div>
    </section>
  );
}

export default MaintenanceAdminPage;