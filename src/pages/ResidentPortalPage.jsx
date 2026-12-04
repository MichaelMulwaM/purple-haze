import React, { useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';

const ZONES = [
  'Apartment / Unit (Private)',
  'Common Areas',
  'Parking & Generator',
  'Gym & Pool',
];

const URGENCIES = ['Low', 'Medium', 'High', 'Emergency'];

function ResidentPortalPage({
  currentUser,
  tickets = [],
  onCreateTicket,
  onAddFollowUp,
}) {
  const [activeTab, setActiveTab] = useState('requests');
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
  const [createdBanner, setCreatedBanner] = useState(null);

  const [followUpDrafts, setFollowUpDrafts] = useState({});
  const [openFollowUpId, setOpenFollowUpId] = useState(null);

  const myTickets = tickets.filter((t) => {
    if (!currentUser) return true;
    const isMine =
      t.submittedByEmail === currentUser.email ||
      (currentUser.unit && t.unit === currentUser.unit);
    return isMine || t.zone !== 'Apartment / Unit (Private)';
  });

  const filteredTickets =
    statusFilter === 'All'
      ? myTickets
      : myTickets.filter((t) => t.status === statusFilter);

  const selectedTicket = selectedTicketId
    ? myTickets.find((t) => t.id === selectedTicketId) || null
    : null;

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoName(file.name);
      setPhotoUrl(URL.createObjectURL(file));
    } else {
      setPhotoName('');
      setPhotoUrl('');
    }
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const newTicket = {
      id: `TKT-${Math.floor(4900 + Math.random() * 900)}`,
      title: title.trim(),
      description: description.trim(),
      zone,
      unit:
        zone === 'Apartment / Unit (Private)'
          ? currentUser?.unit || 'Apt B-402'
          : 'Shared Complex',
      urgency,
      status: 'Pending',
      source: 'Resident',
      submittedBy: currentUser?.name || 'Resident',
      submittedByEmail: currentUser?.email || 'resident@purplehaze.co.ke',
      contactPhone:
        contactPhone.trim() || currentUser?.phone || '+254 712 000 000',
      photoName: photoName || null,
      photoUrl: photoUrl || null,
      createdAt: 'Just now',
      monthKey: '2026-12',
      caretakerNote: 'Awaiting caretaker triage at Purple Haze desk.',
      followUps: [],
    };

    if (onCreateTicket) {
      onCreateTicket(newTicket);
    }
    setCreatedBanner(newTicket);
    setTitle('');
    setDescription('');
    setPhotoName('');
    setPhotoUrl('');
    setSelectedTicketId(null);
    setActiveTab('requests');
  };

  const handleFollowUpSubmit = (e, ticketId) => {
    e.preventDefault();
    const note = (followUpDrafts[ticketId] || '').trim();
    if (!note) return;

    if (onAddFollowUp) {
      onAddFollowUp(ticketId, note, currentUser?.name || 'Resident');
    }
    setFollowUpDrafts((prev) => ({ ...prev, [ticketId]: '' }));
    setOpenFollowUpId(null);
  };

  // Opened Single Ticket View (shows full-size image only here)
  if (selectedTicket && activeTab === 'requests') {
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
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
              {selectedTicket.createdAt}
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
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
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
                  marginBottom: '1rem',
                }}
              >
                <strong style={{ color: 'var(--text-primary)' }}>
                  Caretaker Note:
                </strong>{' '}
                {selectedTicket.caretakerNote}
              </div>
            )}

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
              onSubmit={(e) => handleFollowUpSubmit(e, selectedTicket.id)}
              style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}
            >
              <input
                type="text"
                className="ph-input"
                style={{ flex: '1 1 240px' }}
                placeholder="Add a follow-up note for the caretaker..."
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
                Send Follow-Up
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

    // Opened Single Ticket View (shows full-size image only here)
  if (selectedTicket && activeTab === 'requests') {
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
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
              {selectedTicket.createdAt}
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
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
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
                  marginBottom: '1rem',
                }}
              >
                <strong style={{ color: 'var(--text-primary)' }}>
                  Caretaker Note:
                </strong>{' '}
                {selectedTicket.caretakerNote}
              </div>
            )}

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
              onSubmit={(e) => handleFollowUpSubmit(e, selectedTicket.id)}
              style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}
            >
              <input
                type="text"
                className="ph-input"
                style={{ flex: '1 1 240px' }}
                placeholder="Add a follow-up note for the caretaker..."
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
                Send Follow-Up
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

        {createdBanner && (
          <div
            style={{
              padding: '0.85rem 1rem',
              borderRadius: '10px',
              border: '1px solid rgba(212, 175, 55, 0.45)',
              background: 'rgba(212, 175, 55, 0.1)',
              marginBottom: '1.25rem',
              fontSize: '0.86rem',
            }}
          >
            <strong>Ticket {createdBanner.id} logged:</strong>{' '}
            {createdBanner.title} ({createdBanner.zone}) is now marked{' '}
            <strong>Pending</strong>.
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
                <button type="submit" className="btn-gold">
                  Submit Maintenance Request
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
                gap: '0.6rem',
                marginBottom: '1.15rem',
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

              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Click any ticket card to view full details & photo
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.9rem',
              }}
            >
              {filteredTickets.length === 0 ? (
                <div className="ph-card" style={{ padding: '1.75rem' }}>
                  No requests match the selected status filter.
                </div>
              ) : (
                filteredTickets.map((t) => {
                  const isFollowUpOpen = openFollowUpId === t.id;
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
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              color: 'var(--accent-gold)',
                              marginRight: '0.6rem',
                            }}
                          >
                            {t.id}
                          </span>
                          <strong style={{ fontSize: '1.03rem' }}>
                            {t.title}
                          </strong>
                          {t.photoName && (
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
                          <div
                            style={{
                              fontSize: '0.8rem',
                              color: 'var(--text-secondary)',
                              marginTop: '0.2rem',
                            }}
                          >
                            {t.zone} • {t.unit} • Logged {t.createdAt}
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
                          onClick={() =>
                            setOpenFollowUpId(isFollowUpOpen ? null : t.id)
                          }
                        >
                          {isFollowUpOpen
                            ? 'Close Follow-Up'
                            : 'Reopen / Add Follow-Up Note'}
                        </button>
                      </div>

                      {isFollowUpOpen && (
                        <form
                          onSubmit={(e) => handleFollowUpSubmit(e, t.id)}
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
                            placeholder="Explain what still needs attention..."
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
                            Send Follow-Up
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default ResidentPortalPage;