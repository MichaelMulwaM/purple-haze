import React, { useEffect, useMemo, useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';
import PaginationControls from '../components/PaginationControls';
import WorkspaceQuickActions from '../components/WorkspaceQuickActions';
import { formatTicketTimestamp } from '../utils/formatDate';

const PAGE_SIZE = 8;

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Needs Follow-Up', 'Solved'];

const MONTH_LABELS = {
  '2026-12': 'December 2026',
  '2026-11': 'November 2026',
  '2026-10': 'October 2026',
};

function getMonthLabel(monthKey) {
  if (!monthKey) return 'December 2026';
  return MONTH_LABELS[monthKey] || monthKey;
}

function getCaretakerDisplayName(currentUser) {
  if (!currentUser) return 'Caretaker';
  return currentUser.name || currentUser.email || 'Caretaker';
}

function MaintenanceAdminPage({
  currentUser = null,
  tickets = [],
  onUpdateTicket,
  viewMode: controlledViewMode,
  onViewModeChange,
  onSignOut,
}) {
  // 'queue' | 'pending' | 'byMonth'
  const [internalViewMode, setInternalViewMode] = useState('queue');
  const viewMode = controlledViewMode || internalViewMode;
  const setViewMode = (nextMode) => {
    setInternalViewMode(nextMode);
    setCurrentPage(1);
    if (onViewModeChange) {
      onViewModeChange(nextMode);
    }
  };

  const [monthFilter, setMonthFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [zoneFilter, setZoneFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedId, setSelectedId] = useState(null);
  const [showFullPhoto, setShowFullPhoto] = useState(false);

  const [statusDraft, setStatusDraft] = useState('Pending');
  const [noteDraft, setNoteDraft] = useState('');
  const [caretakerCommentDraft, setCaretakerCommentDraft] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const availableMonths = useMemo(
    () => Array.from(new Set(tickets.map((t) => t.monthKey || '2026-12'))),
    [tickets]
  );

  const isPendingMode = viewMode === 'pending';
  const effectiveStatusFilter = isPendingMode ? 'Pending' : statusFilter;

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      const tMonth = t.monthKey || '2026-12';
      const tSource = t.source || 'Resident';
      const matchesMonth =
        viewMode !== 'byMonth' ||
        monthFilter === 'All' ||
        tMonth === monthFilter;
      const matchesSource = sourceFilter === 'All' || tSource === sourceFilter;
      const matchesZone = zoneFilter === 'All' || t.zone === zoneFilter;
      const matchesStatus =
        effectiveStatusFilter === 'All' || t.status === effectiveStatusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (t.title || '').toLowerCase().includes(q) ||
        (t.id || '').toLowerCase().includes(q) ||
        (t.unit && t.unit.toLowerCase().includes(q));
      return (
        matchesMonth &&
        matchesSource &&
        matchesZone &&
        matchesStatus &&
        matchesSearch
      );
    });
  }, [
    tickets,
    viewMode,
    monthFilter,
    sourceFilter,
    zoneFilter,
    effectiveStatusFilter,
    search,
  ]);

  const paginatedTickets = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const selectedTicket = selectedId
    ? tickets.find((t) => t.id === selectedId) || null
    : null;

  useEffect(() => {
    if (selectedTicket) {
      setStatusDraft(selectedTicket.status);
      setNoteDraft(selectedTicket.caretakerNote || '');
      setCaretakerCommentDraft('');
      setSavedNotice('');
      setShowFullPhoto(false);
    }
  }, [selectedTicket]);

  const handleSaveUpdate = (e) => {
    e.preventDefault();
    if (!selectedTicket) return;

    const caretakerName = getCaretakerDisplayName(currentUser);
    const trimmedComment = caretakerCommentDraft.trim();
    const existingFollowUps = Array.isArray(selectedTicket.followUps)
      ? selectedTicket.followUps
      : [];

    const updates = {
      status: statusDraft,
      caretakerNote: noteDraft.trim(),
      lastUpdatedBy: caretakerName,
    };

    if (trimmedComment) {
      updates.followUps = [
        ...existingFollowUps,
        {
          author: caretakerName,
          authorRole: 'caretaker',
          note: trimmedComment,
          createdAt: new Date().toLocaleDateString('en-KE', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }),
        },
      ];
    }

    if (onUpdateTicket) {
      onUpdateTicket(selectedTicket.id, updates);
    }
    setCaretakerCommentDraft('');
    setSavedNotice(
      trimmedComment
        ? `Updated ${selectedTicket.id} (${statusDraft}) • Comment logged by ${caretakerName}`
        : `Updated ${selectedTicket.id} (${statusDraft})`
    );
  };

  if (selectedTicket) {
    const followUps = Array.isArray(selectedTicket.followUps)
      ? selectedTicket.followUps
      : [];
    const activeCaretakerName = getCaretakerDisplayName(currentUser);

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
              onClick={() => setSelectedId(null)}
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
              ← Back to Maintenance Queue{' '}
              <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                ({getMonthLabel(selectedTicket.monthKey)})
              </span>
            </button>

            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.09em',
                color: 'var(--text-secondary)',
              }}
            >
              ● TICKET #{selectedTicket.id}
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
                  {selectedTicket.id}
                </span>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    padding: '0.25rem 0.6rem',
                    borderRadius: '999px',
                    background: 'rgba(139, 92, 246, 0.16)',
                    color: '#C4B5FD',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                  }}
                >
                  ● {selectedTicket.unit || selectedTicket.zone}
                </span>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    padding: '0.25rem 0.6rem',
                    borderRadius: '999px',
                    background:
                      selectedTicket.source === 'Visitor'
                        ? 'rgba(212, 175, 55, 0.14)'
                        : 'rgba(52, 211, 153, 0.14)',
                    color:
                      selectedTicket.source === 'Visitor'
                        ? 'var(--accent-gold)'
                        : '#6EE7B7',
                    border:
                      selectedTicket.source === 'Visitor'
                        ? '1px solid rgba(212, 175, 55, 0.35)'
                        : '1px solid rgba(52, 211, 153, 0.3)',
                  }}
                >
                  {selectedTicket.source === 'Visitor' ? 'VISITOR' : 'RESIDENT'}
                </span>
                {selectedTicket.reopenedAt && (
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      letterSpacing: '0.05em',
                      padding: '0.25rem 0.6rem',
                      borderRadius: '999px',
                      background: 'rgba(212, 175, 55, 0.16)',
                      color: 'var(--accent-gold)',
                      border: '1px solid rgba(212, 175, 55, 0.35)',
                    }}
                  >
                    REOPENED
                  </span>
                )}
                <UrgencyBadge urgency={selectedTicket.urgency} />
              </div>

              <StatusBadge status={selectedTicket.status} />
            </div>

            <h1
              style={{
                margin: '0 0 1.2rem',
                fontSize: 'clamp(1.35rem, 3vw, 1.7rem)',
                fontWeight: 700,
                letterSpacing: '-0.02em',
              }}
            >
              {selectedTicket.title}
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
                marginBottom: '1.35rem',
              }}
            >
              <div>
                <div className="ph-label">DATE SUBMITTED</div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  {formatTicketTimestamp(selectedTicket)}
                </div>
              </div>
              <div>
                <div className="ph-label">REPORTED BY</div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  {selectedTicket.submittedBy || 'Resident'} (
                  {selectedTicket.unit})
                </div>
              </div>
              <div>
                <div className="ph-label">PROPERTY ZONE</div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  {selectedTicket.zone}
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
                  {selectedTicket.contactPhone || 'Not provided'}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '1.35rem' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.4rem',
                  marginBottom: '0.5rem',
                }}
              >
                <span className="ph-label" style={{ margin: 0 }}>
                  ATTACHED PHOTO
                </span>
                <span
                  style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}
                >
                  {selectedTicket.photoName || 'No photo attached'}
                </span>
              </div>

              {selectedTicket.photoUrl ? (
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
                      gap: '0.5rem',
                      padding: '0.65rem 0.9rem',
                      background: 'rgba(9, 11, 16, 0.85)',
                    }}
                  >
                    <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                      {selectedTicket.photoName}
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
              ) : (
                <div
                  style={{
                    padding: '1rem',
                    borderRadius: '10px',
                    background: 'var(--bg-canvas)',
                    border: '1px dashed var(--border-subtle)',
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {selectedTicket.photoName
                    ? `Photo attachment recorded (${selectedTicket.photoName}).`
                    : 'No photo was uploaded for this ticket.'}
                </div>
              )}
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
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
                {selectedTicket.description}
              </div>
            </div>

            {followUps.length > 0 && (
              <div style={{ marginBottom: '1.4rem' }}>
                <div className="ph-label" style={{ color: '#A78BFA' }}>
                  ↳ FOLLOW-UP THREAD & CARETAKER COMMENTS ({followUps.length})
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.55rem',
                  }}
                >
                  {followUps.map((fu, idx) => {
                    const isCaretakerComment = fu.authorRole === 'caretaker';
                    const commenterName =
                      fu.author || (isCaretakerComment ? 'Caretaker' : 'Resident');

                    return (
                      <div
                        key={idx}
                        style={{
                          padding: '0.85rem 1rem',
                          borderRadius: '8px',
                          borderLeft: isCaretakerComment
                            ? '3px solid var(--accent-gold)'
                            : '3px solid #A78BFA',
                          background: isCaretakerComment
                            ? 'rgba(212, 175, 55, 0.08)'
                            : 'rgba(139, 92, 246, 0.08)',
                          fontSize: '0.86rem',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '0.4rem',
                            marginBottom: '0.3rem',
                          }}
                        >
                          <span
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              color: isCaretakerComment
                                ? 'var(--accent-gold)'
                                : '#C4B5FD',
                            }}
                          >
                            {isCaretakerComment
                              ? `CARETAKER • ${commenterName}`
                              : `RESIDENT • ${commenterName}`}
                          </span>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                            }}
                          >
                            {fu.reopened && (
                              <span
                                style={{
                                  fontSize: '0.7rem',
                                  fontWeight: 700,
                                  color: 'var(--accent-gold)',
                                }}
                              >
                                [Reopened Ticket]
                              </span>
                            )}
                            {fu.createdAt && (
                              <span
                                style={{
                                  fontSize: '0.74rem',
                                  color: 'var(--text-secondary)',
                                }}
                              >
                                {fu.createdAt}
                              </span>
                            )}
                          </div>
                        </div>
                        <span style={{ fontStyle: 'italic' }}>“{fu.note}”</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div
              style={{
                padding: '1.2rem',
                borderRadius: '12px',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                  marginBottom: '0.9rem',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                    UPDATE TICKET STATUS & NOTES
                  </div>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    Posting as{' '}
                    <strong style={{ color: 'var(--accent-gold)' }}>
                      {activeCaretakerName}
                    </strong>{' '}
                    — caretaker comments are stamped with your name on the
                    ticket.
                  </div>
                </div>
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    letterSpacing: '0.07em',
                    padding: '0.25rem 0.6rem',
                    borderRadius: '6px',
                    background: 'rgba(212, 175, 55, 0.14)',
                    color: 'var(--accent-gold)',
                  }}
                >
                  INTERNAL DESK
                </span>
              </div>

              <form
                onSubmit={handleSaveUpdate}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.9rem',
                }}
              >
                <div>
                  <label className="ph-label" htmlFor="dossier-status">
                    UPDATE STATUS
                  </label>
                  <select
                    id="dossier-status"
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

                <div>
                  <label className="ph-label" htmlFor="dossier-note">
                    MAINTENANCE NOTE & RESOLUTION DISPATCH
                  </label>
                  <textarea
                    id="dossier-note"
                    rows={3}
                    className="ph-input"
                    placeholder="Technician scheduled, parts ordered, or resolution summary..."
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                  />
                </div>

                <div>
                  <label
                    className="ph-label"
                    htmlFor="dossier-caretaker-comment"
                  >
                    ADD CARETAKER FOLLOW-UP COMMENT ({activeCaretakerName})
                  </label>
                  <input
                    id="dossier-caretaker-comment"
                    type="text"
                    className="ph-input"
                    placeholder={`Log a follow-up update attributed to ${activeCaretakerName}...`}
                    value={caretakerCommentDraft}
                    onChange={(e) => setCaretakerCommentDraft(e.target.value)}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '0.65rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => setSelectedId(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-gold">
                    ✓ Save Update
                  </button>
                </div>

                {savedNotice && (
                  <div style={{ fontSize: '0.82rem', color: '#34D399' }}>
                    {savedNotice}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const pendingCount = tickets.filter((t) => t.status === 'Pending').length;
  const inProgressCount = tickets.filter(
    (t) => t.status === 'In Progress'
  ).length;
  const followUpCount = tickets.filter(
    (t) => t.status === 'Needs Follow-Up'
  ).length;
  const solvedCount = tickets.filter((t) => t.status === 'Solved').length;

  return (
    <section style={{ padding: '1.5rem 0 3rem' }}>
      <div className="ph-container">
        {/* Personalized Top Workspace Header with Light Mode & Sign Out */}
        <div className="ph-workspace-topbar">
          <div>
            <div className="ph-workspace-meta">
              <span className="ph-role-pill">Caretaker Desk • Kileleshwa</span>
              <span
                style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}
              >
                {pendingCount} pending • {followUpCount} follow-up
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
              Welcome back, {getCaretakerDisplayName(currentUser)}
            </h1>
            <p
              style={{
                margin: '0.2rem 0 0',
                fontSize: '0.84rem',
                color: 'var(--text-secondary)',
              }}
            >
              Prioritize pending issues, update repair statuses, and inspect
              full ticket details.
            </p>
          </div>

          <WorkspaceQuickActions onSignOut={onSignOut}>
            <button
              type="button"
              className="btn-ghost"
              style={{ padding: '0.48rem 0.9rem', fontSize: '0.8rem' }}
              onClick={() => {
                setStatusFilter('Pending');
                setViewMode('pending');
              }}
            >
              Pending Queue ({pendingCount})
            </button>
            <button
              type="button"
              className="btn-gold"
              style={{ padding: '0.48rem 0.9rem', fontSize: '0.8rem' }}
              onClick={() => {
                setStatusFilter('All');
                setViewMode('byMonth');
              }}
            >
              All Tickets ({tickets.length})
            </button>
          </WorkspaceQuickActions>
        </div>

        {/* 4 Summary Cards */}
        <div className="ph-kpi-grid-4">
          <div
            className="ph-card"
            onClick={() => {
              setStatusFilter('Pending');
              setViewMode('pending');
            }}
            style={{
              padding: '1.15rem',
              cursor: 'pointer',
              borderColor: isPendingMode ? 'var(--border-gold)' : undefined,
            }}
          >
            <div
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                color: 'var(--text-secondary)',
              }}
            >
              PENDING
            </div>
            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                color: 'var(--accent-gold)',
                marginTop: '0.2rem',
              }}
            >
              {pendingCount}{' '}
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                }}
              >
                TICKETS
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
              IN PROGRESS
            </div>
            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                marginTop: '0.2rem',
              }}
            >
              {inProgressCount}{' '}
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                }}
              >
                ACTIVE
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
              NEEDS FOLLOW-UP
            </div>
            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                marginTop: '0.2rem',
              }}
            >
              {followUpCount}{' '}
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                }}
              >
                BLOCKED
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
              SOLVED
            </div>
            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                marginTop: '0.2rem',
              }}
            >
              {solvedCount}{' '}
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                }}
              >
                CLOSED
              </span>
            </div>
          </div>
        </div>

        {/* Mode Tabs */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.6rem',
            marginBottom: '1rem',
          }}
        >
          <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={viewMode === 'queue' ? 'btn-gold' : 'btn-ghost'}
              style={{ padding: '0.48rem 0.95rem', fontSize: '0.82rem' }}
              onClick={() => {
                setViewMode('queue');
                setStatusFilter('All');
              }}
            >
              Maintenance Queue ({tickets.length})
            </button>
            <button
              type="button"
              className={isPendingMode ? 'btn-gold' : 'btn-ghost'}
              style={{ padding: '0.48rem 0.95rem', fontSize: '0.82rem' }}
              onClick={() => {
                setStatusFilter('Pending');
                setViewMode('pending');
              }}
            >
              Pending Only ({pendingCount})
            </button>
            <button
              type="button"
              className={viewMode === 'byMonth' ? 'btn-gold' : 'btn-ghost'}
              style={{ padding: '0.48rem 0.95rem', fontSize: '0.82rem' }}
              onClick={() => {
                if (isPendingMode) setStatusFilter('All');
                setViewMode('byMonth');
              }}
            >
              Filter by Month ({tickets.length})
            </button>
          </div>

          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Click any ticket to open full details & attached photo
          </span>
        </div>

        {/* Filters */}
        <div
          className="ph-card"
          style={{ padding: '1.15rem', marginBottom: '1.15rem' }}
        >
          <div className="ph-filter-grid-4">
            <input
              type="text"
              className="ph-input"
              placeholder="Search ID, title, or unit..."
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
              value={effectiveStatusFilter}
              onChange={(e) => {
                const nextStatus = e.target.value;
                setStatusFilter(nextStatus);
                setCurrentPage(1);
                if (nextStatus === 'Pending') {
                  setViewMode('pending');
                } else if (isPendingMode) {
                  setViewMode('queue');
                }
              }}
            >
              <option value="All">All Statuses</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {viewMode === 'byMonth' && (
            <div
              style={{
                display: 'flex',
                gap: '0.45rem',
                flexWrap: 'wrap',
                marginTop: '0.85rem',
              }}
            >
              <button
                type="button"
                className={monthFilter === 'All' ? 'btn-gold' : 'btn-ghost'}
                style={{ padding: '0.38rem 0.75rem', fontSize: '0.76rem' }}
                onClick={() => {
                  setMonthFilter('All');
                  setCurrentPage(1);
                }}
              >
                All Months ({tickets.length})
              </button>
              {availableMonths.map((mk) => {
                const countForMonth = tickets.filter(
                  (t) => (t.monthKey || '2026-12') === mk
                ).length;
                return (
                  <button
                    key={mk}
                    type="button"
                    className={monthFilter === mk ? 'btn-gold' : 'btn-ghost'}
                    style={{ padding: '0.38rem 0.75rem', fontSize: '0.76rem' }}
                    onClick={() => {
                      setMonthFilter(mk);
                      setCurrentPage(1);
                    }}
                  >
                    {getMonthLabel(mk)} ({countForMonth})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Paginated Ticket Table (Max 8 items per page) */}
        <div className="ph-card" style={{ padding: '1.15rem' }}>
          <div className="ph-table-wrap">
            <table className="ph-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>#</th>
                  <th>ID</th>
                  <th>Zone / Unit</th>
                  <th>Source</th>
                  <th>Issue Summary</th>
                  <th>Urgency</th>
                  <th>Status</th>
                  <th>Logged</th>
                </tr>
              </thead>
              <tbody>
                {paginatedTickets.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      style={{
                        padding: '1.25rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      No tickets match the current filters.
                    </td>
                  </tr>
                ) : (
                  paginatedTickets.map((t, index) => {
                    const isVisitor = t.source === 'Visitor';
                    const latestNote =
                      Array.isArray(t.followUps) && t.followUps.length > 0
                        ? t.followUps[t.followUps.length - 1]
                        : null;
                    const latestPrefix =
                      latestNote?.authorRole === 'caretaker'
                        ? `Caretaker (${latestNote.author})`
                        : latestNote?.author || 'Follow-up';

                    return (
                      <tr
                        key={t.id}
                        onClick={() => setSelectedId(t.id)}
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
                              fontSize: '0.74rem',
                              fontWeight: 600,
                              padding: '0.22rem 0.5rem',
                              borderRadius: '6px',
                              background: 'var(--bg-canvas)',
                              border: '1px solid var(--border-subtle)',
                            }}
                          >
                            {t.unit || t.zone}
                          </span>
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
                              color: isVisitor
                                ? 'var(--accent-gold)'
                                : '#C4B5FD',
                              border: isVisitor
                                ? '1px solid rgba(212, 175, 55, 0.35)'
                                : '1px solid rgba(139, 92, 246, 0.3)',
                            }}
                          >
                            {isVisitor ? 'Visitor' : 'Resident'}
                          </span>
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
                            {t.reopenedAt && (
                              <span
                                style={{
                                  fontSize: '0.7rem',
                                  fontWeight: 700,
                                  color: 'var(--accent-gold)',
                                  marginLeft: '0.4rem',
                                }}
                              >
                                [Reopened]
                              </span>
                            )}
                          </div>
                          <div className="ph-table-summary-sub">
                            {getMonthLabel(t.monthKey)} • {t.zone}
                            {latestNote
                              ? ` • ${latestPrefix}: “${latestNote.note}”`
                              : ''}
                          </div>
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
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
            itemLabel="tickets"
          />
        </div>
      </div>
    </section>
  );
}

export default MaintenanceAdminPage;