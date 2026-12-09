import React, { useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';
import {
  generateTicketSafetyPrecaution,
  getTicketPrecaution,
} from '../utils/aiPrecaution';
import { formatTicketTimestamp } from '../utils/formatDate';

const ZONES = [
  'Apartment / Unit (Private)',
  'Common Areas',
  'Parking & Generator',
  'Gym & Pool',
];

const URGENCIES = ['Low', 'Medium', 'High', 'Emergency'];

function formatMonthLabel(monthKey) {
  if (!monthKey || monthKey === 'Unknown') return 'Earlier / Unspecified Month';
  const match = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!match) return monthKey;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const date = new Date(year, monthIndex, 1);
  if (Number.isNaN(date.getTime())) return monthKey;
  return date.toLocaleDateString('en-KE', { month: 'long', year: 'numeric' });
}

function ResidentPortalPage({
  currentUser,
  tickets = [],
  onCreateTicket,
  onAddFollowUp,
}) {
  const [activeTab, setActiveTab] = useState('requests');
  const [viewMode, setViewMode] = useState('recent'); // 'recent' (max 8) | 'monthly' (all grouped by month)
  const [monthFilter, setMonthFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [showFullPhoto, setShowFullPhoto] = useState(false);

  const [zone, setZone] = useState('Apartment / Unit (Private)');
  const [urgency, setUrgency] = useState('Medium');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contactPhone, setContactPhone] = useState(currentUser?.phone || '');
  const [photoName, setPhotoName] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [purpleAiModalTicket, setPurpleAiModalTicket] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [followUpDrafts, setFollowUpDrafts] = useState({});
  const [openFollowUpId, setOpenFollowUpId] = useState(null);

  const myTickets = tickets.filter((t) => {
    if (!currentUser) return false;
    const matchesUserId =
      Boolean(currentUser.id) && t.submittedById === currentUser.id;
    const matchesEmail =
      Boolean(currentUser.email) &&
      t.submittedByEmail?.toLowerCase() === currentUser.email.toLowerCase();
    const matchesUnit =
      Boolean(currentUser.unit) &&
      t.unit === currentUser.unit &&
      t.source !== 'Visitor';
    return matchesUserId || matchesEmail || matchesUnit;
  });

  const filteredTickets =
    statusFilter === 'All'
      ? myTickets
      : myTickets.filter((t) => t.status === statusFilter);

  const recentTickets = filteredTickets.slice(0, 8);
  const hasOverflowTickets = filteredTickets.length > 8;

  const availableMonths = Array.from(
    new Set(filteredTickets.map((t) => t.monthKey || '2026-12'))
  ).sort((a, b) => b.localeCompare(a));

  const monthlyFilteredTickets =
    monthFilter === 'All'
      ? filteredTickets
      : filteredTickets.filter((t) => (t.monthKey || '2026-12') === monthFilter);

  const ticketsByMonth = monthlyFilteredTickets.reduce((acc, ticket) => {
    const key = ticket.monthKey || '2026-12';
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(ticket);
    return acc;
  }, {});

  const orderedMonthKeys = Object.keys(ticketsByMonth).sort((a, b) =>
    b.localeCompare(a)
  );

  const selectedTicket = selectedTicketId
    ? myTickets.find((t) => t.id === selectedTicketId) || null
    : null;

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setPhotoName('');
      setPhotoUrl('');
      return;
    }
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const cleanTitle = title.trim();
      const cleanDescription = description.trim();
      const aiAdvice = await generateTicketSafetyPrecaution({
        title: cleanTitle,
        description: cleanDescription,
        zone,
        urgency,
      });

      const now = new Date();
      const newTicket = {
        id: `TKT-${Math.floor(4900 + Math.random() * 900)}`,
        title: cleanTitle,
        description: cleanDescription,
        zone,
        unit:
          zone === 'Apartment / Unit (Private)'
            ? currentUser?.unit || 'Apt B-402'
            : 'Shared Complex',
        urgency,
        status: 'Pending',
        source: 'Resident',
        submittedById: currentUser?.id || null,
        submittedBy: currentUser?.name || 'Resident',
        submittedByEmail: currentUser?.email || 'resident@purplehaze.co.ke',
        contactPhone:
          contactPhone.trim() || currentUser?.phone || '+254 712 000 000',
        photoName: photoName || null,
        photoUrl: photoUrl || null,
        createdAtIso: now.toISOString(),
        createdAt: now.toLocaleDateString('en-KE', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        monthKey: '2026-12',
        caretakerNote: 'Awaiting caretaker triage at Purple Haze desk.',
        aiAdvice,
        followUps: [],
      };

      if (onCreateTicket) {
        await onCreateTicket(newTicket);
      }
      setPurpleAiModalTicket(newTicket);
      setTitle('');
      setDescription('');
      setPhotoName('');
      setPhotoUrl('');
      setSelectedTicketId(null);
      setActiveTab('requests');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFollowUpSubmit = async (e, ticket) => {
    e.preventDefault();
    const ticketId = ticket.id;
    const note = (followUpDrafts[ticketId] || '').trim();
    if (!note) return;

    const wasSolved = ticket.status === 'Solved';

    if (onAddFollowUp) {
      await onAddFollowUp(
        ticketId,
        note,
        currentUser?.name || 'Resident',
        { reopenTicket: wasSolved }
      );
    }
    setFollowUpDrafts((prev) => ({ ...prev, [ticketId]: '' }));
    setOpenFollowUpId(null);
    if (wasSolved && statusFilter === 'Solved') {
      setStatusFilter('Needs Follow-Up');
    }
  };

  const renderTicketCard = (t, rowNumber) => {
    const isFollowUpOpen = openFollowUpId === t.id;
    const isAlreadyReopened =
      t.status === 'Needs Follow-Up' || Boolean(t.reopenedAt);
    const followUpButtonLabel = isFollowUpOpen
      ? 'Close Follow-Up'
      : t.status === 'Solved' && !isAlreadyReopened
        ? 'Reopen Ticket'
        : 'Add Follow-Up Note';

    return (
      <div
        key={t.id}
        className="ph-card"
        onClick={() => setSelectedTicketId(t.id)}
        style={{ padding: '1.35rem', cursor: 'pointer' }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '0.55rem',
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '1.55rem',
                padding: '0.12rem 0.45rem',
                borderRadius: '6px',
                fontSize: '0.72rem',
                fontWeight: 800,
                background: 'rgba(212, 175, 55, 0.14)',
                color: 'var(--accent-gold)',
                border: '1px solid rgba(212, 175, 55, 0.35)',
                marginRight: '0.5rem',
              }}
            >
              {rowNumber}
            </span>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                color: 'var(--accent-gold)',
                marginRight: '0.6rem',
              }}
            >
              {t.id}
            </span>
            <strong style={{ fontSize: '1.03rem' }}>{t.title}</strong>
            {(t.photoUrl || t.photoName) && (
              <span
                style={{
                  marginLeft: '0.55rem',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  color: 'var(--accent-gold)',
                }}
              >
                [Photo attached]
              </span>
            )}
            {t.reopenedAt && (
              <span
                style={{
                  marginLeft: '0.55rem',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '0.15rem 0.5rem',
                  borderRadius: '999px',
                  background: 'rgba(212, 175, 55, 0.14)',
                  color: 'var(--accent-gold)',
                }}
              >
                Reopened
              </span>
            )}
            <div
              style={{
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
                marginTop: '0.2rem',
              }}
            >
              {t.zone} • {t.unit} • Logged {formatTicketTimestamp(t)}
            </div>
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

        <p
          style={{
            margin: '0 0 0.75rem',
            fontSize: '0.88rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.55,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {t.description}
        </p>

        {t.caretakerNote && (
          <div
            style={{
              padding: '0.65rem 0.85rem',
              borderRadius: '8px',
              background: 'var(--bg-canvas)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.82rem',
              color: 'var(--text-secondary)',
              marginBottom: '0.75rem',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            <strong style={{ color: 'var(--text-primary)' }}>
              Caretaker Note:
            </strong>{' '}
            {t.caretakerNote}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
            flexWrap: 'wrap',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="btn-ghost"
            style={{
              padding: '0.42rem 0.8rem',
              fontSize: '0.78rem',
            }}
            onClick={() => setSelectedTicketId(t.id)}
          >
            Open Ticket Details
          </button>
          <button
            type="button"
            className="btn-ghost"
            style={{
              padding: '0.42rem 0.8rem',
              fontSize: '0.78rem',
            }}
            onClick={() => setOpenFollowUpId(isFollowUpOpen ? null : t.id)}
          >
            {followUpButtonLabel}
          </button>
        </div>

        {isFollowUpOpen && (
          <form
            onSubmit={(e) => handleFollowUpSubmit(e, t)}
            onClick={(e) => e.stopPropagation()}
            style={{
              marginTop: '0.8rem',
              display: 'flex',
              gap: '0.5rem',
              flexWrap: 'wrap',
            }}
          >
            <input
              type="text"
              className="ph-input"
              style={{ flex: '1 1 240px' }}
              placeholder={
                t.status === 'Solved' && !isAlreadyReopened
                  ? 'Explain why this ticket needs to be reopened...'
                  : 'Explain what still needs attention...'
              }
              value={followUpDrafts[t.id] || ''}
              onChange={(e) =>
                setFollowUpDrafts((prev) => ({
                  ...prev,
                  [t.id]: e.target.value,
                }))
              }
              required
            />
            <button
              type="submit"
              className="btn-gold"
              style={{
                padding: '0.55rem 1rem',
                fontSize: '0.82rem',
              }}
            >
              {t.status === 'Solved' && !isAlreadyReopened
                ? 'Reopen & Send Follow-Up'
                : 'Send Follow-Up'}
            </button>
          </form>
        )}
      </div>
    );
  };

  if (selectedTicket && activeTab === 'requests') {
    const precautionText = getTicketPrecaution(selectedTicket);
    const isAlreadyReopened =
      selectedTicket.status === 'Needs Follow-Up' ||
      Boolean(selectedTicket.reopenedAt);

    return (
      <section style={{ padding: '2rem 0 3rem' }}>
        <div className="ph-container" style={{ maxWidth: '860px' }}>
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
                setSelectedTicketId(null);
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
              ← Back to My Requests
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
                    fontSize: '1.1rem',
                    fontWeight: 800,
                    color: 'var(--accent-gold)',
                  }}
                >
                  {selectedTicket.id}
                </span>
                <UrgencyBadge urgency={selectedTicket.urgency} />
                {selectedTicket.reopenedAt && (
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.55rem',
                      borderRadius: '999px',
                      background: 'rgba(212, 175, 55, 0.14)',
                      color: 'var(--accent-gold)',
                    }}
                  >
                    Reopened
                  </span>
                )}
              </div>

              <StatusBadge status={selectedTicket.status} />
            </div>

            <h1
              style={{
                margin: '0 0 0.45rem',
                fontSize: '1.5rem',
                fontWeight: 700,
              }}
            >
              {selectedTicket.title}
            </h1>

            <div
              style={{
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
                marginBottom: '1.25rem',
              }}
            >
              {selectedTicket.zone} • {selectedTicket.unit} • Logged{' '}
              {formatTicketTimestamp(selectedTicket)}
            </div>

            {selectedTicket.photoUrl && (
              <div style={{ marginBottom: '1.35rem' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '0.5rem',
                  }}
                >
                  <span className="ph-label" style={{ margin: 0 }}>
                    ATTACHED PHOTO
                  </span>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {selectedTicket.photoName}
                  </span>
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
                      maxHeight: showFullPhoto ? 'none' : '280px',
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
              </div>
            )}

            <div style={{ marginBottom: '1.15rem' }}>
              <div className="ph-label">ISSUE DESCRIPTION</div>
              <div
                style={{
                  padding: '0.9rem 1rem',
                  borderRadius: '10px',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.88rem',
                  lineHeight: 1.55,
                }}
              >
                {selectedTicket.description}
              </div>
            </div>

            {selectedTicket.caretakerNote && (
              <div
                style={{
                  padding: '0.75rem 0.95rem',
                  borderRadius: '8px',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.84rem',
                  color: 'var(--text-secondary)',
                  marginBottom: '0.85rem',
                }}
              >
                <strong style={{ color: 'var(--text-primary)' }}>
                  Caretaker Note:
                </strong>{' '}
                {selectedTicket.caretakerNote}
              </div>
            )}

            <div
              style={{
                padding: '0.75rem 0.95rem',
                borderRadius: '8px',
                background: 'rgba(212, 175, 55, 0.06)',
                border: '1px solid rgba(212, 175, 55, 0.28)',
                fontSize: '0.82rem',
                lineHeight: 1.5,
                color: 'var(--text-secondary)',
                marginBottom: '1rem',
              }}
            >
              <strong style={{ color: 'var(--accent-gold)' }}>
                Purple AI — Safety Precaution:
              </strong>{' '}
              {precautionText}
            </div>

            {selectedTicket.followUps && selectedTicket.followUps.length > 0 && (
              <div
                style={{
                  marginBottom: '1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.45rem',
                }}
              >
                {selectedTicket.followUps.map((fu, idx) => (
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

            <form
              onSubmit={(e) => handleFollowUpSubmit(e, selectedTicket)}
              style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}
            >
              <input
                type="text"
                className="ph-input"
                style={{ flex: '1 1 240px' }}
                placeholder={
                  selectedTicket.status === 'Solved' && !isAlreadyReopened
                    ? 'Explain why this ticket needs to be reopened...'
                    : 'Add a follow-up note for the caretaker...'
                }
                value={followUpDrafts[selectedTicket.id] || ''}
                onChange={(e) =>
                  setFollowUpDrafts((prev) => ({
                    ...prev,
                    [selectedTicket.id]: e.target.value,
                  }))
                }
                required
              />
              <button
                type="submit"
                className="btn-gold"
                style={{ padding: '0.55rem 1rem', fontSize: '0.82rem' }}
              >
                {selectedTicket.status === 'Solved' && !isAlreadyReopened
                  ? 'Reopen & Send Follow-Up'
                  : 'Send Follow-Up'}
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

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
              RESIDENT PORTAL • {currentUser?.unit || 'APT B-402'} •{' '}
              {currentUser?.phone || '+254 712 345 678'}
            </span>
            <h1
              style={{
                margin: 0,
                fontSize: '1.6rem',
                fontWeight: 700,
                letterSpacing: '-0.02em',
              }}
            >
              Welcome, {currentUser?.name || 'Resident'}
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={activeTab === 'requests' ? 'btn-gold' : 'btn-ghost'}
              style={{ padding: '0.55rem 1rem', fontSize: '0.84rem' }}
              onClick={() => {
                setSelectedTicketId(null);
                setActiveTab('requests');
              }}
            >
              My Requests ({myTickets.length})
            </button>
            <button
              type="button"
              className={activeTab === 'report' ? 'btn-gold' : 'btn-ghost'}
              style={{ padding: '0.55rem 1rem', fontSize: '0.84rem' }}
              onClick={() => {
                setSelectedTicketId(null);
                setActiveTab('report');
              }}
            >
              + Report an Issue
            </button>
          </div>
        </div>

        {/* Purple AI Popup Modal after Ticket Submission */}
        {purpleAiModalTicket && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="purple-ai-modal-title"
            onClick={() => setPurpleAiModalTicket(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1000,
              backgroundColor: 'rgba(6, 8, 14, 0.78)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
            }}
          >
            <div
              className="ph-card"
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '520px',
                padding: '1.65rem',
                border: '1px solid rgba(212, 175, 55, 0.45)',
                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '0.85rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0.25rem 0.65rem',
                      borderRadius: '999px',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      letterSpacing: '0.07em',
                      background: 'rgba(139, 92, 246, 0.18)',
                      color: '#C4B5FD',
                      border: '1px solid rgba(139, 92, 246, 0.4)',
                    }}
                  >
                    ✦ PURPLE AI
                  </span>
                  <span
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      color: 'var(--accent-gold)',
                    }}
                  >
                    {purpleAiModalTicket.id} • LOGGED
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setPurpleAiModalTicket(null)}
                  aria-label="Close Purple AI popup"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    fontSize: '1.15rem',
                    lineHeight: 1,
                    cursor: 'pointer',
                    padding: '0.2rem 0.4rem',
                  }}
                >
                  ✕
                </button>
              </div>

              <h2
                id="purple-ai-modal-title"
                style={{
                  margin: '0 0 0.35rem',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                }}
              >
                {purpleAiModalTicket.title}
              </h2>

              <div
                style={{
                  fontSize: '0.8rem',
                  color: 'var(--text-secondary)',
                  marginBottom: '1.1rem',
                }}
              >
                {purpleAiModalTicket.zone} • {purpleAiModalTicket.unit} • Status:{' '}
                <strong style={{ color: 'var(--accent-gold)' }}>Pending</strong>
              </div>

              <div
                style={{
                  padding: '0.95rem 1.05rem',
                  borderRadius: '10px',
                  background: 'rgba(212, 175, 55, 0.07)',
                  border: '1px solid rgba(212, 175, 55, 0.32)',
                  marginBottom: '1.25rem',
                }}
              >
                <div
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                    color: 'var(--accent-gold)',
                    marginBottom: '0.4rem',
                  }}
                >
                  PURPLE AI SAFETY PRECAUTION
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: '0.88rem',
                    lineHeight: 1.55,
                    color: 'var(--text-primary)',
                  }}
                >
                  {purpleAiModalTicket.aiAdvice ||
                    getTicketPrecaution(purpleAiModalTicket)}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '0.6rem',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ padding: '0.52rem 0.95rem', fontSize: '0.82rem' }}
                  onClick={() => {
                    const ticketId = purpleAiModalTicket.id;
                    setPurpleAiModalTicket(null);
                    setActiveTab('requests');
                    setSelectedTicketId(ticketId);
                  }}
                >
                  View Full Ticket
                </button>
                <button
                  type="button"
                  className="btn-gold"
                  style={{ padding: '0.52rem 1rem', fontSize: '0.82rem' }}
                  onClick={() => {
                    setPurpleAiModalTicket(null);
                    setSelectedTicketId(null);
                    setActiveTab('requests');
                  }}
                >
                  Go to My Tickets
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'report' ? (
          <div
            className="ph-card"
            style={{ padding: '1.75rem', maxWidth: '760px' }}
          >
            <span
              style={{
                display: 'inline-block',
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.09em',
                color: 'var(--accent-gold)',
                marginBottom: '0.4rem',
              }}
            >
              NEW MAINTENANCE REQUEST
            </span>
            <h2
              style={{
                margin: '0 0 1.1rem',
                fontSize: '1.3rem',
                fontWeight: 700,
              }}
            >
              Log a Private Unit or Shared Zone Issue
            </h2>

            <form
              onSubmit={handleCreateSubmit}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
              }}
            >
              <div>
                <label className="ph-label">PROPERTY ZONE</label>
                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}
                >
                  {ZONES.map((z) => (
                    <button
                      key={z}
                      type="button"
                      className={zone === z ? 'btn-gold' : 'btn-ghost'}
                      style={{ padding: '0.5rem 0.9rem', fontSize: '0.82rem' }}
                      onClick={() => setZone(z)}
                    >
                      {z}
                    </button>
                  ))}
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '0.85rem',
                }}
              >
                <div>
                  <label className="ph-label" htmlFor="res-urgency">
                    URGENCY LEVEL
                  </label>
                  <select
                    id="res-urgency"
                    className="ph-input"
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value)}
                  >
                    {URGENCIES.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="ph-label" htmlFor="res-phone">
                    CONTACT PHONE NUMBER
                  </label>
                  <input
                    id="res-phone"
                    type="tel"
                    className="ph-input"
                    placeholder="+254 7XX XXX XXX"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="ph-label" htmlFor="res-title">
                  ISSUE TITLE
                </label>
                <input
                  id="res-title"
                  type="text"
                  className="ph-input"
                  placeholder="e.g., Master bathroom mixer tap leaking"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="ph-label" htmlFor="res-desc">
                  DETAILED DESCRIPTION
                </label>
                <textarea
                  id="res-desc"
                  rows={3}
                  className="ph-input"
                  placeholder="Include exact room, symptoms, and preferred caretaker access window..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="ph-label" htmlFor="res-photo">
                  ATTACH PHOTO (OPTIONAL)
                </label>
                <input
                  id="res-photo"
                  type="file"
                  accept="image/*"
                  className="ph-input"
                  style={{ padding: '0.45rem 0.65rem', fontSize: '0.8rem' }}
                  onChange={handlePhotoChange}
                />
              </div>

              <div
                style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}
              >
                <button type="submit" className="btn-gold" disabled={isSubmitting}>
                  {isSubmitting
                    ? 'Purple AI Checking Precaution...'
                    : 'Submit Maintenance Request'}
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setActiveTab('requests')}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div>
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
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {['All', 'Pending', 'In Progress', 'Needs Follow-Up', 'Solved'].map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      className={statusFilter === st ? 'btn-gold' : 'btn-ghost'}
                      style={{ padding: '0.42rem 0.85rem', fontSize: '0.8rem' }}
                      onClick={() => setStatusFilter(st)}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={viewMode === 'recent' ? 'btn-gold' : 'btn-ghost'}
                  style={{ padding: '0.42rem 0.85rem', fontSize: '0.8rem' }}
                  onClick={() => {
                    setViewMode('recent');
                    setMonthFilter('All');
                  }}
                >
                  Recent ({Math.min(filteredTickets.length, 8)}/8)
                </button>
                <button
                  type="button"
                  className={viewMode === 'monthly' ? 'btn-gold' : 'btn-ghost'}
                  style={{ padding: '0.42rem 0.85rem', fontSize: '0.8rem' }}
                  onClick={() => setViewMode('monthly')}
                >
                  All Tickets by Month ({filteredTickets.length})
                </button>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
                marginBottom: '1.15rem',
              }}
            >
              <span
                style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}
              >
                {viewMode === 'recent'
                  ? `Showing up to 8 most recent tickets (${recentTickets.length} displayed of ${filteredTickets.length} matching)`
                  : `Showing ${monthlyFilteredTickets.length} tickets arranged by month`}
              </span>
              <span
                style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}
              >
                Click any ticket card to view full details & photo
              </span>
            </div>

            {viewMode === 'monthly' && availableMonths.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.45rem',
                  marginBottom: '1.15rem',
                }}
              >
                <button
                  type="button"
                  className={monthFilter === 'All' ? 'btn-gold' : 'btn-ghost'}
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.76rem' }}
                  onClick={() => setMonthFilter('All')}
                >
                  All Months
                </button>
                {availableMonths.map((mk) => (
                  <button
                    key={mk}
                    type="button"
                    className={monthFilter === mk ? 'btn-gold' : 'btn-ghost'}
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.76rem' }}
                    onClick={() => setMonthFilter(mk)}
                  >
                    {formatMonthLabel(mk)} (
                    {
                      filteredTickets.filter(
                        (t) => (t.monthKey || '2026-12') === mk
                      ).length
                    }
                    )
                  </button>
                ))}
              </div>
            )}

            {filteredTickets.length === 0 ? (
              <div className="ph-card" style={{ padding: '1.75rem' }}>
                No requests match the selected status filter.
              </div>
            ) : viewMode === 'recent' ? (
              <>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.9rem',
                  }}
                >
                  {recentTickets.map((t, idx) => renderTicketCard(t, idx + 1))}
                </div>

                {hasOverflowTickets && (
                  <div
                    className="ph-card"
                    style={{
                      marginTop: '1rem',
                      padding: '1rem 1.25rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.75rem',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.84rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      Showing the latest{' '}
                      <strong style={{ color: 'var(--text-primary)' }}>8</strong>{' '}
                      tickets.{' '}
                      <strong style={{ color: 'var(--accent-gold)' }}>
                        {filteredTickets.length - 8} more
                      </strong>{' '}
                      available in the monthly archive.
                    </span>
                    <button
                      type="button"
                      className="btn-gold"
                      style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem' }}
                      onClick={() => setViewMode('monthly')}
                    >
                      View All Tickets by Month →
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.5rem',
                }}
              >
                {orderedMonthKeys.map((monthKey) => {
                  const groupTickets = ticketsByMonth[monthKey] || [];
                  return (
                    <div key={monthKey}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          paddingBottom: '0.5rem',
                          marginBottom: '0.85rem',
                          borderBottom: '1px solid var(--border-subtle)',
                        }}
                      >
                        <h2
                          style={{
                            margin: 0,
                            fontSize: '1.05rem',
                            fontWeight: 700,
                            color: 'var(--accent-gold)',
                          }}
                        >
                          {formatMonthLabel(monthKey)}
                        </h2>
                        <span
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {groupTickets.length}{' '}
                          {groupTickets.length === 1 ? 'ticket' : 'tickets'}
                        </span>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.9rem',
                        }}
                      >
                        {groupTickets.map((t, idx) =>
                          renderTicketCard(t, idx + 1)
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default ResidentPortalPage;