import React, { useMemo, useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';
import PaginationControls from '../components/PaginationControls';
import { compressImageToDataUrl } from '../utils/imageCompression';
import {
  buildLocalSafetyPrecaution,
  generateTicketSafetyPrecaution,
  getTicketPrecaution,
} from '../utils/safetyPrecautions';
import { formatTicketTimestamp } from '../utils/formatDate';

const PAGE_SIZE = 8;

const ZONES = [
  'Apartment / Unit (Private)',
  'Common Areas',
  'Parking & Generator',
  'Gym & Pool',
];

const URGENCIES = ['Low', 'Medium', 'High', 'Emergency'];

function getCurrentMonthKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function ResidentPortalPage({
  currentUser,
  tickets = [],
  onCreateTicket,
  onAddFollowUp,
  activeTab: controlledTab,
  onTabChange,
}) {
  const [internalTab, setInternalTab] = useState('requests');
  const activeTab = controlledTab || internalTab;
  const setActiveTab = (nextTab) => {
    setInternalTab(nextTab);
    if (onTabChange) {
      onTabChange(nextTab);
    }
  };

  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Issue submission form state
  const [title, setTitle] = useState('');
  const [zone, setZone] = useState(ZONES[0]);
  const [urgency, setUrgency] = useState('Medium');
  const [description, setDescription] = useState('');
  const [contactPhone, setContactPhone] = useState(
    currentUser?.phone || '+254 712 345 678'
  );
  const [photoName, setPhotoName] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState('');

  // Follow-up & reopen state
  const [followUpText, setFollowUpText] = useState('');
  const [followUpFeedback, setFollowUpFeedback] = useState('');
  const [sendingFollowUp, setSendingFollowUp] = useState(false);

  const myTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (t.source === 'Visitor') return false;
      const byUid =
        Boolean(currentUser?.id) && t.submittedById === currentUser.id;
      const byEmail =
        Boolean(currentUser?.email) &&
        (t.submittedByEmail || '').toLowerCase() ===
          currentUser.email.toLowerCase();
      const byUnit =
        Boolean(currentUser?.unit) && t.unit === currentUser.unit;
      return byUid || byEmail || byUnit;
    });
  }, [tickets, currentUser]);

  const counts = useMemo(() => {
    return {
      total: myTickets.length,
      pending: myTickets.filter((t) => t.status === 'Pending').length,
      inProgress: myTickets.filter((t) => t.status === 'In Progress').length,
      followUp: myTickets.filter(
        (t) => t.status === 'Needs Follow-Up' || t.status === 'Reopened'
      ).length,
      solved: myTickets.filter((t) => t.status === 'Solved').length,
    };
  }, [myTickets]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return myTickets.filter((t) => {
      const matchesStatus =
        statusFilter === 'All' || t.status === statusFilter;
      const matchesSearch =
        !q ||
        (t.title || '').toLowerCase().includes(q) ||
        (t.id || '').toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q) ||
        (t.zone || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [myTickets, statusFilter, searchQuery]);

  const paginatedTickets = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredTickets.slice(start, start + PAGE_SIZE);
  }, [filteredTickets, currentPage]);

  const selectedTicket = useMemo(() => {
    if (!selectedTicketId) return null;
    return myTickets.find((t) => t.id === selectedTicketId) || null;
  }, [myTickets, selectedTicketId]);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setPhotoName('');
      setPhotoUrl('');
      return;
    }

    setPhotoName(file.name);
    try {
      const compressedUrl = await compressImageToDataUrl(file);
      setPhotoUrl(compressedUrl);
    } catch (err) {
      console.warn('Photo compression fallback:', err.message);
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotoUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setSubmittedNotice('');

    const ticketId = `TKT-${Math.floor(4900 + Math.random() * 900)}`;
    const now = new Date();
    const draftTicket = {
      id: ticketId,
      title: title.trim(),
      description: description.trim(),
      zone,
      unit: currentUser?.unit || 'Apt B-402',
      urgency,
      status: 'Pending',
      source: 'Resident',
      submittedBy: currentUser?.name || 'Resident',
      submittedById: currentUser?.id || null,
      submittedByEmail: currentUser?.email || null,
      contactPhone: contactPhone.trim() || currentUser?.phone || '',
      photoName: photoName || null,
      photoUrl: photoUrl || null,
      createdAtIso: now.toISOString(),
      createdAt: now.toLocaleDateString('en-KE', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      monthKey: getCurrentMonthKey(),
      caretakerNote: 'Logged by resident—awaiting caretaker assignment.',
      followUps: [],
    };

    try {
      const aiPrecaution = await generateTicketSafetyPrecaution(draftTicket);
      const finalTicket = aiPrecaution
        ? { ...draftTicket, aiAdvice: aiPrecaution }
        : draftTicket;

      if (onCreateTicket) {
        await onCreateTicket(finalTicket);
      }

      setTitle('');
      setZone(ZONES[0]);
      setUrgency('Medium');
      setDescription('');
      setPhotoName('');
      setPhotoUrl('');
      setSelectedTicketId(null);
      setCurrentPage(1);
      setActiveTab('requests');
      setSubmittedNotice(
        `Ticket ${ticketId} submitted and logged for ${draftTicket.unit}.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFollowUpSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTicket || !followUpText.trim() || sendingFollowUp) return;

    const isSolved = selectedTicket.status === 'Solved';
    const authorName = currentUser?.name || 'Resident';

    setSendingFollowUp(true);
    setFollowUpFeedback('');
    try {
      if (onAddFollowUp) {
        await onAddFollowUp(selectedTicket.id, followUpText.trim(), authorName, {
          reopenTicket: isSolved,
        });
      }

      setFollowUpText('');
      setFollowUpFeedback(
        isSolved
          ? 'Ticket reopened with your note and sent to the caretaker.'
          : 'Follow-up note sent to the maintenance desk.'
      );
    } catch (err) {
      setFollowUpFeedback(
        err?.message ||
          'Could not send follow-up. Please publish the Firestore update rules.'
      );
    } finally {
      setSendingFollowUp(false);
    }
  };

  return (
    <section style={{ padding: '1.5rem 0 3rem' }}>
      <div className="ph-container">
        {activeTab !== 'report' && (
          <>
            {/* Personalized Top Workspace Header */}
            <div className="ph-workspace-topbar">
              <div>
                <div className="ph-workspace-meta">
                  <span className="ph-role-pill">
                    Resident Portal • {currentUser?.unit || 'Apt B-402'}
                  </span>
                  <span
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {currentUser?.phone || '+254 712 345 678'}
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
                  Welcome back, {currentUser?.name || 'Resident'}
                </h1>
                <p
                  style={{
                    margin: '0.2rem 0 0',
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  Track your apartment requests, review caretaker updates, or
                  log a new maintenance issue.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={
                    activeTab === 'requests' ? 'btn-gold' : 'btn-ghost'
                  }
                  style={{ padding: '0.48rem 0.9rem', fontSize: '0.8rem' }}
                  onClick={() => {
                    setSelectedTicketId(null);
                    setActiveTab('requests');
                  }}
                >
                  My Requests ({counts.total})
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ padding: '0.48rem 0.9rem', fontSize: '0.8rem' }}
                  onClick={() => {
                    setSelectedTicketId(null);
                    setFollowUpFeedback('');
                    setActiveTab('report');
                  }}
                >
                  + Report an Issue
                </button>
              </div>
            </div>

            {submittedNotice && (
              <div
                style={{
                  padding: '0.8rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid rgba(52, 211, 153, 0.35)',
                  background: 'rgba(16, 185, 129, 0.1)',
                  color: '#34D399',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  marginBottom: '1.25rem',
                }}
              >
                {submittedNotice}
              </div>
            )}

            {/* 4 Summary Cards */}
            <div className="ph-kpi-grid-4">
              <div className="ph-card" style={{ padding: '1.15rem' }}>
                <div
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: 'var(--text-secondary)',
                  }}
                >
                  MY TICKETS
                </div>
                <div
                  style={{
                    fontSize: '1.75rem',
                    fontWeight: 800,
                    marginTop: '0.2rem',
                  }}
                >
                  {counts.total}{' '}
                  <span
                    style={{
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    TOTAL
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
                  PENDING
                </div>
                <div
                  style={{
                    fontSize: '1.75rem',
                    fontWeight: 800,
                    marginTop: '0.2rem',
                    color: 'var(--accent-gold)',
                  }}
                >
                  {counts.pending}{' '}
                  <span
                    style={{
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    QUEUED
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
                  IN PROGRESS / FOLLOW-UP
                </div>
                <div
                  style={{
                    fontSize: '1.75rem',
                    fontWeight: 800,
                    marginTop: '0.2rem',
                  }}
                >
                  {counts.inProgress + counts.followUp}{' '}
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
                  SOLVED
                </div>
                <div
                  style={{
                    fontSize: '1.75rem',
                    fontWeight: 800,
                    marginTop: '0.2rem',
                  }}
                >
                  {counts.solved}{' '}
                  <span
                    style={{
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    COMPLETED
                  </span>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Report Issue Tab */}
        {activeTab === 'report' ? (
          <div style={{ maxWidth: '820px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
                marginBottom: '1.1rem',
              }}
            >
              <div>
                <div className="ph-role-pill" style={{ marginBottom: '0.35rem' }}>
                  {currentUser?.unit || 'Apt B-402'} • New Request
                </div>
                <h1 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 800 }}>
                  Report a Maintenance Issue
                </h1>
              </div>

              <button
                type="button"
                className="btn-ghost"
                onClick={() => setActiveTab('requests')}
              >
                ← Back to My Tickets
              </button>
            </div>

            <div className="ph-card" style={{ padding: '1.6rem' }}>
              <div style={{ marginBottom: '1.25rem' }}>
                <span className="ph-eyebrow" style={{ marginBottom: '0.5rem' }}>
                  NEW MAINTENANCE REQUEST
                </span>
                <h2
                  style={{
                    margin: '0 0 0.25rem',
                    fontSize: '1.25rem',
                    fontWeight: 700,
                  }}
                >
                  Submit a Maintenance Ticket
                </h2>
                <p
                  style={{
                    margin: 0,
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  Logged directly under{' '}
                  <strong style={{ color: 'var(--text-primary)' }}>
                    {currentUser?.name || 'Resident'}
                  </strong>{' '}
                  ({currentUser?.unit || 'Apt B-402'}).
                </p>
              </div>

              <form
                onSubmit={handleCreateSubmit}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                }}
              >
                <div>
                  <label className="ph-label" htmlFor="res-title">
                    ISSUE TITLE
                  </label>
                  <input
                    id="res-title"
                    type="text"
                    className="ph-input"
                    placeholder="e.g., Bedroom door handle latch sticking"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '0.85rem',
                  }}
                >
                  <div>
                    <label className="ph-label" htmlFor="res-zone">
                      PROPERTY ZONE
                    </label>
                    <select
                      id="res-zone"
                      className="ph-input"
                      value={zone}
                      onChange={(e) => setZone(e.target.value)}
                    >
                      {ZONES.map((z) => (
                        <option key={z} value={z}>
                          {z}
                        </option>
                      ))}
                    </select>
                  </div>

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
                      CONTACT PHONE
                    </label>
                    <input
                      id="res-phone"
                      type="tel"
                      className="ph-input"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="ph-label" htmlFor="res-description">
                    DETAILED DESCRIPTION
                  </label>
                  <textarea
                    id="res-description"
                    rows={4}
                    className="ph-input"
                    placeholder="Describe the exact problem, location inside the unit, and when it started..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="ph-label" htmlFor="res-photo">
                    PHOTO ATTACHMENT (OPTIONAL)
                  </label>
                  <input
                    id="res-photo"
                    type="file"
                    accept="image/*"
                    className="ph-input"
                    onChange={handlePhotoChange}
                  />
                  {photoName && (
                    <div
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--accent-gold)',
                        marginTop: '0.35rem',
                      }}
                    >
                      Selected: {photoName}
                    </div>
                  )}
                </div>

                {description.trim().length > 5 && (
                  <div
                    style={{
                      padding: '0.85rem 1rem',
                      borderRadius: '10px',
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-gold)',
                      fontSize: '0.82rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <strong style={{ color: 'var(--accent-gold)' }}>
                      Immediate Safety Precaution:
                    </strong>{' '}
                    {buildLocalSafetyPrecaution({
                      title,
                      description,
                      zone,
                      urgency,
                    })}
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '0.65rem',
                    flexWrap: 'wrap',
                    marginTop: '0.25rem',
                  }}
                >
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => setActiveTab('requests')}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-gold"
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? 'Submitting Ticket...'
                      : 'Submit Maintenance Ticket'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : selectedTicket ? (
          /* Ticket Detail & Follow-Up / Reopen View */
          <div className="ph-card" style={{ padding: '1.6rem', maxWidth: '880px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
                paddingBottom: '0.9rem',
                marginBottom: '1.15rem',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedTicketId(null);
                  setFollowUpFeedback('');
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

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <UrgencyBadge urgency={selectedTicket.urgency} />
                <StatusBadge status={selectedTicket.status} />
              </div>
            </div>

            <div
              style={{
                fontSize: '0.78rem',
                fontWeight: 700,
                color: 'var(--accent-gold)',
                marginBottom: '0.3rem',
              }}
            >
              #{selectedTicket.id} • {selectedTicket.unit || currentUser?.unit} •{' '}
              {selectedTicket.zone}
            </div>

            <h2
              style={{
                margin: '0 0 1rem',
                fontSize: 'clamp(1.25rem, 2.8vw, 1.6rem)',
                fontWeight: 700,
              }}
            >
              {selectedTicket.title}
            </h2>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: '0.8rem',
                padding: '0.9rem 1rem',
                borderRadius: '10px',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
                marginBottom: '1.15rem',
              }}
            >
              <div>
                <div className="ph-label">LOGGED ON</div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  {formatTicketTimestamp(selectedTicket)}
                </div>
              </div>
              <div>
                <div className="ph-label">UNIT</div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  {selectedTicket.unit || currentUser?.unit || 'Apt B-402'}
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
                  {selectedTicket.contactPhone || currentUser?.phone || 'N/A'}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '1.15rem' }}>
              <div className="ph-label">DESCRIPTION</div>
              <div
                style={{
                  padding: '0.9rem 1rem',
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

            <div
              style={{
                padding: '0.9rem 1rem',
                borderRadius: '10px',
                background: 'rgba(212, 175, 55, 0.08)',
                border: '1px solid var(--border-gold)',
                fontSize: '0.85rem',
                lineHeight: 1.55,
                marginBottom: '1.15rem',
              }}
            >
              <strong style={{ color: 'var(--accent-gold)' }}>
                Safety Guidance:
              </strong>{' '}
              {getTicketPrecaution(selectedTicket)}
            </div>

            {selectedTicket.caretakerNote && (
              <div
                style={{
                  padding: '0.85rem 1rem',
                  borderRadius: '10px',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)',
                  marginBottom: '1.15rem',
                }}
              >
                <strong style={{ color: 'var(--text-primary)' }}>
                  Caretaker Update:
                </strong>{' '}
                {selectedTicket.caretakerNote}
              </div>
            )}

            {Array.isArray(selectedTicket.followUps) &&
              selectedTicket.followUps.length > 0 && (
                <div style={{ marginBottom: '1.25rem' }}>
                  <div className="ph-label" style={{ color: '#A78BFA' }}>
                    ↳ CONVERSATION & CARETAKER UPDATES (
                    {selectedTicket.followUps.length})
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                    }}
                  >
                    {selectedTicket.followUps.map((fu, idx) => {
                      const isCaretaker = fu.authorRole === 'caretaker';
                      const senderName =
                        fu.author || (isCaretaker ? 'Caretaker' : 'Resident');

                      return (
                        <div
                          key={idx}
                          style={{
                            padding: '0.8rem 0.95rem',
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
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: '0.4rem',
                              marginBottom: '0.25rem',
                            }}
                          >
                            <strong
                              style={{
                                fontSize: '0.74rem',
                                color: isCaretaker
                                  ? 'var(--accent-gold)'
                                  : '#C4B5FD',
                              }}
                            >
                              {isCaretaker
                                ? `CARETAKER • ${senderName}`
                                : `RESIDENT • ${senderName}`}
                              {fu.reopened ? ' (Reopened)' : ''}
                            </strong>
                            <span
                              style={{
                                fontSize: '0.74rem',
                                color: 'var(--text-secondary)',
                              }}
                            >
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

            <form
              onSubmit={handleFollowUpSubmit}
              style={{
                padding: '1.1rem',
                borderRadius: '12px',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <label className="ph-label" htmlFor="res-followup">
                {selectedTicket.status === 'Solved'
                  ? 'ISSUE PERSISTED? ADD A NOTE TO REOPEN TICKET'
                  : 'ADD A FOLLOW-UP UPDATE FOR THE CARETAKER'}
              </label>
              <textarea
                id="res-followup"
                rows={3}
                className="ph-input"
                placeholder={
                  selectedTicket.status === 'Solved'
                    ? 'Explain what is still happening so the caretaker can reopen this ticket...'
                    : 'Share availability, access details, or an update on the issue...'
                }
                value={followUpText}
                onChange={(e) => setFollowUpText(e.target.value)}
                required
              />
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.65rem',
                  marginTop: '0.8rem',
                }}
              >
                <span style={{ fontSize: '0.8rem', color: '#34D399' }}>
                  {followUpFeedback}
                </span>
                <button
                  type="submit"
                  className="btn-gold"
                  disabled={sendingFollowUp}
                >
                  {sendingFollowUp
                    ? 'Sending...'
                    : selectedTicket.status === 'Solved'
                    ? 'Reopen Ticket with Note'
                    : 'Send Follow-Up'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Requests List (Paginated at 8 per page) */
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
              <div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: '1.1rem',
                    fontWeight: 700,
                  }}
                >
                  Your Maintenance Requests ({filteredTickets.length})
                </h2>
                <p
                  style={{
                    margin: '0.2rem 0 0',
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  Click any request to view safety guidance, caretaker notes, or
                  post a follow-up.
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: '0.6rem',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                }}
              >
                <input
                  type="text"
                  className="ph-input"
                  style={{
                    width: '210px',
                    padding: '0.45rem 0.75rem',
                    fontSize: '0.82rem',
                  }}
                  placeholder="Search ticket ID or title..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                />

                <select
                  className="ph-input"
                  style={{
                    width: 'auto',
                    padding: '0.45rem 0.75rem',
                    fontSize: '0.82rem',
                  }}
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
            </div>

            {paginatedTickets.length === 0 ? (
              <div
                style={{
                  padding: '2rem 1rem',
                  textAlign: 'center',
                  color: 'var(--text-secondary)',
                  fontSize: '0.88rem',
                }}
              >
                <div style={{ marginBottom: '0.85rem' }}>
                  No maintenance requests match your current view.
                </div>
                <button
                  type="button"
                  className="btn-gold"
                  onClick={() => setActiveTab('report')}
                >
                  + Report an Issue
                </button>
              </div>
            ) : (
              <>
                <div className="ph-table-wrap">
                  <table className="ph-table">
                    <thead>
                      <tr>
                        <th style={{ width: '40px' }}>#</th>
                        <th>ID</th>
                        <th>Zone</th>
                        <th>Issue Summary</th>
                        <th>Urgency</th>
                        <th>Status</th>
                        <th>Logged</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedTickets.map((t, index) => (
                        <tr
                          key={t.id}
                          onClick={() => {
                            setSelectedTicketId(t.id);
                            setFollowUpFeedback('');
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
                            #{t.id}
                          </td>
                          <td style={{ whiteSpace: 'nowrap', fontSize: '0.82rem' }}>
                            {t.zone}
                          </td>
                          <td>
                            <div className="ph-table-summary-title">
                              {t.title}
                            </div>
                            <div className="ph-table-summary-sub">
                              {t.description}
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
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default ResidentPortalPage;