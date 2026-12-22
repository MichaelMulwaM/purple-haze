import React, { useMemo, useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';
import PaginationControls from '../components/PaginationControls';
import SchedulePicker from '../components/SchedulePicker';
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

function isSharedZone(zone) {
  return zone && zone !== 'Apartment / Unit (Private)';
}

function ResidentPortalPage({
  currentUser,
  tickets = [],
  selectedTicketId: controlledSelectedId,
  onSelectTicket,
  onCreateTicket,
  onEditTicket,
  onAddFollowUp,
  activeTab: controlledTab,
  onTabChange,
}) {
  const [internalTab, setInternalTab] = useState('requests');
  const activeTab = controlledTab || internalTab;

  const [internalSelectedId, setInternalSelectedId] = useState(null);
  const selectedTicketId =
    controlledSelectedId !== undefined ? controlledSelectedId : internalSelectedId;

  const setSelectedTicketId = (id) => {
    setInternalSelectedId(id);
    if (onSelectTicket) onSelectTicket(id);
  };

  const setActiveTab = (nextTab) => {
    setInternalTab(nextTab);
    setEditingTicketId(null);
    setCurrentPage(1);
    if (onTabChange) onTabChange(nextTab);
  };

  const [editingTicketId, setEditingTicketId] = useState(null);
  const [showFullPhoto, setShowFullPhoto] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [title, setTitle] = useState('');
  const [zone, setZone] = useState(ZONES[0]);
  const [urgency, setUrgency] = useState('Medium');
  const [description, setDescription] = useState('');
  const [contactPhone, setContactPhone] = useState(
    currentUser?.phone || '+254 712 345 678'
  );
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState('');

  const [followUpText, setFollowUpText] = useState('');
  const [followUpFeedback, setFollowUpFeedback] = useState('');
  const [followUpIsError, setFollowUpIsError] = useState(false);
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

  const myOpenTickets = useMemo(
    () => myTickets.filter((t) => t.status !== 'Solved'),
    [myTickets]
  );

  const mySolvedTickets = useMemo(
    () => myTickets.filter((t) => t.status === 'Solved'),
    [myTickets]
  );

  const sharedTickets = useMemo(
    () =>
      tickets.filter((t) => isSharedZone(t.zone) || t.source === 'Visitor'),
    [tickets]
  );

  const baseList = useMemo(() => {
    if (activeTab === 'shared') return sharedTickets;
    if (activeTab === 'solved') return mySolvedTickets;
    return myOpenTickets;
  }, [activeTab, sharedTickets, mySolvedTickets, myOpenTickets]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baseList.filter((t) => {
      return (
        !q ||
        (t.title || '').toLowerCase().includes(q) ||
        (t.id || '').toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q) ||
        (t.zone || '').toLowerCase().includes(q) ||
        (t.submittedBy || '').toLowerCase().includes(q) ||
        (t.source || '').toLowerCase().includes(q)
      );
    });
  }, [baseList, searchQuery]);

  const paginatedTickets = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredTickets.slice(start, start + PAGE_SIZE);
  }, [filteredTickets, currentPage]);

  const selectedTicket = useMemo(() => {
    if (!selectedTicketId) return null;
    return tickets.find((t) => t.id === selectedTicketId) || null;
  }, [tickets, selectedTicketId]);

  const resetForm = () => {
    setTitle('');
    setZone(ZONES[0]);
    setUrgency('Medium');
    setDescription('');
    setScheduledDate('');
    setScheduledTime('');
    setPhotoName('');
    setPhotoUrl('');
    setEditingTicketId(null);
  };

  const startEditTicket = (ticket, e) => {
    if (e) e.stopPropagation();
    if (!ticket || ticket.status === 'Solved') return;
    setEditingTicketId(ticket.id);
    setTitle(ticket.title || '');
    setZone(ticket.zone || ZONES[0]);
    setUrgency(ticket.urgency || 'Medium');
    setDescription(ticket.description || '');
    setContactPhone(ticket.contactPhone || currentUser?.phone || '');
    setScheduledDate(ticket.scheduledDate || '');
    setScheduledTime(ticket.scheduledTime || '');
    setPhotoName(ticket.photoName || '');
    setPhotoUrl(ticket.photoUrl || '');
    setSelectedTicketId(null);
    setInternalTab('report');
    if (onTabChange) onTabChange('report');
  };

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
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setPhotoUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateOrEditSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setSubmittedNotice('');

    try {
      if (editingTicketId && onEditTicket) {
        await onEditTicket(editingTicketId, {
          title: title.trim(),
          description: description.trim(),
          zone,
          urgency,
          contactPhone: contactPhone.trim(),
          scheduledDate: scheduledDate || null,
          scheduledTime: scheduledTime || null,
          photoName: photoName || null,
          photoUrl: photoUrl || null,
        });
        const idDone = editingTicketId;
        resetForm();
        setActiveTab('requests');
        setSubmittedNotice(`Ticket ${idDone} updated successfully.`);
        return;
      }

      const ticketId = `TKT-${Math.floor(4900 + Math.random() * 900)}`;
      const now = new Date();
      const draftTicket = {
        id: ticketId,
        title: title.trim(),
        description: description.trim(),
        zone,
        unit: currentUser?.unit || 'Apt A-001',
        urgency,
        status: 'Pending',
        source: 'Resident',
        submittedBy: currentUser?.name || 'Resident',
        submittedById: currentUser?.id || null,
        submittedByEmail: currentUser?.email || null,
        contactPhone: contactPhone.trim() || currentUser?.phone || '',
        scheduledDate: scheduledDate || null,
        scheduledTime: scheduledTime || null,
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

      const aiPrecaution = await generateTicketSafetyPrecaution(draftTicket);
      const finalTicket = aiPrecaution
        ? { ...draftTicket, aiAdvice: aiPrecaution }
        : draftTicket;

      if (onCreateTicket) {
        await onCreateTicket(finalTicket);
      }

      resetForm();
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
    setFollowUpIsError(false);
    try {
      if (onAddFollowUp) {
        await onAddFollowUp(selectedTicket.id, followUpText.trim(), authorName, {
          reopenTicket: isSolved,
        });
      }
      setFollowUpText('');
      setFollowUpIsError(false);
      setFollowUpFeedback(
        isSolved
          ? 'Ticket reopened with your note and sent to the caretaker.'
          : 'Follow-up note sent to the maintenance desk.'
      );
    } catch (err) {
      setFollowUpIsError(true);
      setFollowUpFeedback(
        err?.code === 'permission-denied'
          ? 'Missing or insufficient permissions to send a note.'
          : err?.message || 'Could not send follow-up.'
      );
    } finally {
      setSendingFollowUp(false);
    }
  };

  return (
    <section style={{ padding: '1.5rem 0 3rem' }}>
      <div className="ph-container">
        {!selectedTicket && activeTab !== 'report' && (
          <>
            <div className="ph-workspace-topbar">
              <div>
                <div className="ph-workspace-meta">
                  <span className="ph-role-pill">
                    Resident Portal • {currentUser?.unit || 'Apt A-001'}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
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
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={activeTab === 'requests' ? 'btn-gold' : 'btn-ghost'}
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
                  onClick={() => setActiveTab('requests')}
                >
                  Open ({myOpenTickets.length})
                </button>
                <button
                  type="button"
                  className={activeTab === 'shared' ? 'btn-gold' : 'btn-ghost'}
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
                  onClick={() => setActiveTab('shared')}
                >
                  Shared ({sharedTickets.length})
                </button>
                <button
                  type="button"
                  className={activeTab === 'solved' ? 'btn-gold' : 'btn-ghost'}
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
                  onClick={() => setActiveTab('solved')}
                >
                  Solved ({mySolvedTickets.length})
                </button>
                <button
                  type="button"
                  className="btn-gold"
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
                  onClick={() => {
                    resetForm();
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
          </>
        )}

        {selectedTicket ? (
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
                  setShowFullPhoto(false);
                  setFollowUpFeedback('');
                  setFollowUpIsError(false);
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  color: 'var(--accent-gold)',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ← Back to Tickets
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {selectedTicket.status !== 'Solved' &&
                  selectedTicket.unit === currentUser?.unit && (
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ padding: '0.32rem 0.65rem', fontSize: '0.76rem' }}
                      onClick={(e) => startEditTicket(selectedTicket, e)}
                    >
                      ✎ Edit
                    </button>
                  )}
                <UrgencyBadge urgency={selectedTicket.urgency} />
                <StatusBadge status={selectedTicket.status} />
              </div>
            </div>

            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-gold)' }}>
              #{selectedTicket.id} •{' '}
              {selectedTicket.source === 'Visitor' ? 'Visitor' : 'Resident'} •{' '}
              {selectedTicket.submittedBy || 'Resident'} (
              {selectedTicket.unit || selectedTicket.zone})
            </div>
            <h2 style={{ margin: '0.3rem 0 0.35rem' }}>{selectedTicket.title}</h2>
            <div
              style={{
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
                marginBottom: '0.9rem',
              }}
            >
              Created by <strong>{selectedTicket.submittedBy || 'Resident'}</strong> •
              Logged <strong>{formatTicketTimestamp(selectedTicket)}</strong>
            </div>

            {(selectedTicket.scheduledDate || selectedTicket.counterDate) && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '0.75rem',
                  padding: '0.85rem 1rem',
                  borderRadius: '10px',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-gold)',
                  marginBottom: '1.1rem',
                  fontSize: '0.84rem',
                }}
              >
                {selectedTicket.scheduledDate && (
                  <div>
                    <div className="ph-label">YOUR PREFERRED APPOINTMENT</div>
                    <strong>
                      {selectedTicket.scheduledDate}{' '}
                      {selectedTicket.scheduledTime || ''}
                    </strong>
                  </div>
                )}
                {selectedTicket.counterDate && (
                  <div>
                    <div className="ph-label">CARETAKER COUNTER PROPOSAL</div>
                    <strong style={{ color: 'var(--accent-gold)' }}>
                      {selectedTicket.counterDate}{' '}
                      {selectedTicket.counterTime || ''}
                    </strong>
                  </div>
                )}
              </div>
            )}

            {selectedTicket.photoUrl && (
              <div style={{ marginBottom: '1.15rem' }}>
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

            <div style={{ marginBottom: '1rem' }}>
              <div className="ph-label">DESCRIPTION</div>
              <div
                style={{
                  padding: '0.9rem 1rem',
                  borderRadius: '10px',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.9rem',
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
                marginBottom: '1rem',
              }}
            >
              <strong style={{ color: 'var(--accent-gold)' }}>
                Safety Guidance:
              </strong>{' '}
              {getTicketPrecaution(selectedTicket)}
            </div>

            {Array.isArray(selectedTicket.followUps) &&
              selectedTicket.followUps.length > 0 && (
                <div style={{ marginBottom: '1.2rem' }}>
                  <div className="ph-label" style={{ color: '#A78BFA' }}>
                    ↳ UPDATES & COMMENTS ({selectedTicket.followUps.length})
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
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

            <form
              onSubmit={handleFollowUpSubmit}
              style={{
                padding: '1rem',
                borderRadius: '12px',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <label className="ph-label" htmlFor="res-followup">
                {selectedTicket.status === 'Solved'
                  ? 'REOPEN WITH A NOTE'
                  : 'ADD FOLLOW-UP NOTE'}
              </label>
              <textarea
                id="res-followup"
                rows={3}
                className="ph-input"
                value={followUpText}
                onChange={(e) => setFollowUpText(e.target.value)}
                required
              />
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginTop: '0.75rem',
                }}
              >
                <span
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: followUpIsError ? 600 : 400,
                    color: followUpIsError ? '#FCA5A5' : '#34D399',
                  }}
                >
                  {followUpFeedback}
                </span>
                <button
                  type="submit"
                  className="btn-gold"
                  disabled={sendingFollowUp}
                >
                  {sendingFollowUp ? 'Sending...' : 'Send Note'}
                </button>
              </div>
            </form>
          </div>
        ) : activeTab === 'report' ? (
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
              <h1 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 800 }}>
                {editingTicketId
                  ? `Edit Ticket #${editingTicketId}`
                  : 'Report a Maintenance Issue'}
              </h1>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  resetForm();
                  setActiveTab('requests');
                }}
              >
                ← Back
              </button>
            </div>

            <div className="ph-card" style={{ padding: '1.6rem' }}>
              <form
                onSubmit={handleCreateOrEditSubmit}
                style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
              >
                <div>
                  <label className="ph-label" htmlFor="res-title">
                    ISSUE TITLE
                  </label>
                  <input
                    id="res-title"
                    type="text"
                    className="ph-input"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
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

                <SchedulePicker
                  dateLabel="PREFERRED APPOINTMENT DATE"
                  timeLabel="PREFERRED APPOINTMENT TIME"
                  dateValue={scheduledDate}
                  timeValue={scheduledTime}
                  onDateChange={setScheduledDate}
                  onTimeChange={setScheduledTime}
                />

                <div>
                  <label className="ph-label" htmlFor="res-description">
                    DETAILED DESCRIPTION
                  </label>
                  <textarea
                    id="res-description"
                    rows={4}
                    className="ph-input"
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

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => {
                      resetForm();
                      setActiveTab('requests');
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-gold" disabled={isSubmitting}>
                    {isSubmitting
                      ? 'Saving...'
                      : editingTicketId
                      ? 'Save Changes'
                      : 'Submit Ticket'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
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
              <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                {activeTab === 'shared'
                  ? `Common / Shared Tickets (${filteredTickets.length})`
                  : activeTab === 'solved'
                  ? `Solved Tickets (${filteredTickets.length})`
                  : `My Open Tickets (${filteredTickets.length})`}
              </h2>
              <input
                type="text"
                className="ph-input"
                style={{ width: '240px', padding: '0.45rem 0.75rem', fontSize: '0.82rem' }}
                placeholder="Search ID, title, reporter..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            {paginatedTickets.length === 0 ? (
              <div style={{ padding: '1.75rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No tickets found in this section.
              </div>
            ) : (
              <>
                <div className="ph-table-wrap">
                  <table className="ph-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>ID</th>
                        {activeTab === 'shared' && <th>Reported By</th>}
                        <th>Zone</th>
                        <th>Issue Summary</th>
                        <th>Urgency</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedTickets.map((t, index) => {
                        const isVisitor = t.source === 'Visitor';
                        return (
                          <tr
                            key={t.id}
                            onClick={() => {
                              setSelectedTicketId(t.id);
                              setShowFullPhoto(false);
                            }}
                            style={{ cursor: 'pointer' }}
                          >
                            <td>{(currentPage - 1) * PAGE_SIZE + index + 1}</td>
                            <td style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>
                              #{t.id}
                            </td>
                            {activeTab === 'shared' && (
                              <td style={{ whiteSpace: 'nowrap' }}>
                                <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>
                                  {t.submittedBy ||
                                    (isVisitor ? 'Anonymous Visitor' : 'Resident')}
                                </div>
                                <span
                                  style={{
                                    fontSize: '0.66rem',
                                    fontWeight: 700,
                                    padding: '0.12rem 0.45rem',
                                    borderRadius: '999px',
                                    background: isVisitor
                                      ? 'rgba(212, 175, 55, 0.14)'
                                      : 'rgba(139, 92, 246, 0.14)',
                                    color: isVisitor ? 'var(--accent-gold)' : '#C4B5FD',
                                  }}
                                >
                                  {isVisitor
                                    ? 'Visitor'
                                    : `Resident • ${t.unit || 'Unit'}`}
                                </span>
                              </td>
                            )}
                            <td>{t.zone}</td>
                            <td>
                              <div className="ph-table-summary-title">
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
                              <div className="ph-table-summary-sub">
                                {formatTicketTimestamp(t)}
                                {t.scheduledDate
                                  ? ` • Appt: ${t.scheduledDate} ${t.scheduledTime || ''}`
                                  : ''}
                                {t.counterDate
                                  ? ` • Counter: ${t.counterDate} ${t.counterTime || ''}`
                                  : ''}
                              </div>
                            </td>
                            <td><UrgencyBadge urgency={t.urgency} /></td>
                            <td><StatusBadge status={t.status} /></td>
                            <td>
                              {t.status !== 'Solved' &&
                              t.unit === currentUser?.unit ? (
                                <button
                                  type="button"
                                  className="btn-ghost"
                                  title="Edit Ticket"
                                  style={{ padding: '0.28rem 0.55rem', fontSize: '0.78rem' }}
                                  onClick={(e) => startEditTicket(t, e)}
                                >
                                  ✎
                                </button>
                              ) : (
                                <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                  View
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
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