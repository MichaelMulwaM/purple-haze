import React, { useState } from 'react';

const SHARED_ZONES = ['Common Areas', 'Parking & Generator', 'Gym & Pool'];

const HOW_IT_WORKS_CARDS = [
  {
    eyebrow: '01 • 4 PROPERTY ZONES',
    title: 'Private & Shared Separation',
    description:
      'Apartment/Unit repairs stay private to your residence, while Gym & Pool, Parking & Generator, and Common Areas are tracked across the complex.',
  },
  {
    eyebrow: '02 • LIVE STATUS TRACKING',
    title: 'Transparent Caretaker Triage',
    description:
      'Every submission moves clearly through Pending, In Progress, Needs Follow-Up, and Solved with timestamped maintenance notes.',
  },
  {
    eyebrow: '03 • 24/7 FOLLOW-UP & SYNC',
    title: 'Direct Escalation & Sign-Off',
    description:
      'Reopen incomplete fixes with a follow-up note, attach photo evidence, or reach the Kileleshwa caretaker desk immediately via WhatsApp.',
  },
];

function LandingPage({ onNavigateToPortal, onSubmitVisitorReport }) {
  const [zone, setZone] = useState('Common Areas');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    setPhotoName(file ? file.name : '');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const payload = {
      zone,
      title: title.trim(),
      description: description.trim(),
      contactPhone: contactPhone.trim() || 'Anonymous Visitor',
      photoName: photoName || null,
      createdAt: 'Just now',
    };

    if (onSubmitVisitorReport) {
      onSubmitVisitorReport(payload);
    }

    setSubmittedTicket(payload);
    setTitle('');
    setDescription('');
    setContactPhone('');
    setPhotoName('');
  };

  return (
    <div>
      {/* Tight Hero Section */}
      <section className="hero-compact">
        <div className="ph-container">
          <div style={{ maxWidth: '720px' }}>
            <span className="ph-eyebrow">
              KILELESHWA, NAIROBI • PURPLE HAZE RESIDENCES
            </span>
            <h1 className="hero-title">
              Elevated living,{' '}
              <span className="gold-accent">effortlessly maintained.</span>
            </h1>
            <p className="hero-subtitle">
              Log private apartment requests, track shared amenities, and keep
              facility records organized across Purple Haze.
            </p>

            <div className="hero-cta-row">
              <button
                type="button"
                className="btn-gold"
                onClick={() => onNavigateToPortal && onNavigateToPortal()}
              >
                Resident Sign In
              </button>
              <a href="#visitor-report" className="btn-ghost">
                Report a Visitor Issue ↓
              </a>
            </div>
          </div>

          {/* 3-Column Status Strip */}
          <div className="hero-status-bar">
            <div className="hero-status-item">
              <span className="status-dot" />
              <span>Kileleshwa, Nairobi • Purple Haze Residences</span>
            </div>
            <div className="hero-status-item">
              <span className="status-dot" />
              <span>Caretaker & Maintenance Desk Open</span>
            </div>
            <div className="hero-status-item">
              <span className="status-dot" />
              <span>Private & Shared Requests • Direct WhatsApp Support</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works — 3-Card System Overview */}
      <section
        id="how-it-works"
        style={{ padding: '2.25rem 0 0.75rem' }}
      >
        <div className="ph-container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '1.1rem',
            }}
          >
            <div>
              <span className="ph-eyebrow" style={{ marginBottom: '0.35rem' }}>
                HOW IT WORKS • FACILITY WORKFLOW
              </span>
              <h2
                style={{
                  margin: 0,
                  fontSize: '1.35rem',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                }}
              >
                Structured maintenance from report to resolution.
              </h2>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '1rem',
            }}
          >
            {HOW_IT_WORKS_CARDS.map((card) => (
              <div
                key={card.eyebrow}
                className="ph-card"
                style={{
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.45rem',
                }}
              >
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    color: 'var(--accent-gold)',
                  }}
                >
                  {card.eyebrow}
                </span>
                <h3 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700 }}>
                  {card.title}
                </h3>
                <p
                  style={{
                    margin: 0,
                    fontSize: '0.86rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.55,
                  }}
                >
                  {card.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Anonymous Visitor Issue Reporting */}
      <section
        id="visitor-report"
        style={{ padding: '1.5rem 0 2.75rem' }}
      >
        <div className="ph-container">
          <div
            className="ph-card"
            style={{
              padding: '1.75rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '1.75rem',
              alignItems: 'start',
            }}
          >
            {/* Left Explanation Column */}
            <div>
              <span
                style={{
                  display: 'inline-block',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.09em',
                  color: 'var(--accent-gold)',
                  marginBottom: '0.5rem',
                }}
              >
                VISITOR & GUEST REPORTING • NO ACCOUNT REQUIRED
              </span>
              <h2
                style={{
                  margin: '0 0 0.65rem',
                  fontSize: '1.45rem',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                }}
              >
                Spotted an issue in a shared area?
              </h2>
              <p
                style={{
                  margin: '0 0 1.1rem',
                  fontSize: '0.9rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.6,
                }}
              >
                Visitors and guests can report shared facility issues—such as
                lift faults, lobby lighting, or parking gate trouble—without an
                account. Private unit requests require a verified resident login.
              </p>

              <div
                style={{
                  padding: '0.95rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-canvas)',
                  fontSize: '0.83rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.5,
                }}
              >
                All visitor submissions appear in the{' '}
                <strong style={{ color: 'var(--text-primary)' }}>
                  Maintenance Admin Active Queue
                </strong>{' '}
                for caretaker verification.
              </div>
            </div>

            {/* Right Form Column */}
            <form
              onSubmit={handleSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}
            >
              <div>
                <label className="ph-label">SHARED ZONE</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {SHARED_ZONES.map((item) => {
                    const active = zone === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setZone(item)}
                        className={active ? 'btn-gold' : 'btn-ghost'}
                        style={{ padding: '0.5rem 0.9rem', fontSize: '0.82rem' }}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="ph-label" htmlFor="visitor-title">
                  ISSUE TITLE
                </label>
                <input
                  id="visitor-title"
                  type="text"
                  className="ph-input"
                  placeholder="e.g., Main lobby lift not stopping on 3rd floor"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="ph-label" htmlFor="visitor-desc">
                  SHORT DESCRIPTION
                </label>
                <textarea
                  id="visitor-desc"
                  rows={3}
                  className="ph-input"
                  placeholder="Describe what you noticed and the exact shared location..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <label className="ph-label" htmlFor="visitor-contact">
                    PHONE NUMBER (OPTIONAL)
                  </label>
                  <input
                    id="visitor-contact"
                    type="tel"
                    className="ph-input"
                    placeholder="+254 7XX XXX XXX"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                  />
                </div>

                <div>
                  <label className="ph-label" htmlFor="visitor-photo">
                    ATTACH PHOTO (OPTIONAL)
                  </label>
                  <input
                    id="visitor-photo"
                    type="file"
                    accept="image/*"
                    className="ph-input"
                    style={{ padding: '0.45rem 0.65rem', fontSize: '0.8rem' }}
                    onChange={handlePhotoChange}
                  />
                </div>
              </div>

              <button type="submit" className="btn-gold" style={{ width: '100%' }}>
                Submit Visitor Report
              </button>

              {submittedTicket && (
                <div
                  style={{
                    padding: '0.75rem 0.95rem',
                    borderRadius: '8px',
                    border: '1px solid rgba(52, 211, 153, 0.35)',
                    background: 'rgba(16, 185, 129, 0.1)',
                    fontSize: '0.83rem',
                    color: 'var(--text-primary)',
                  }}
                >
                  <strong>Report logged for {submittedTicket.zone}:</strong>{' '}
                  {submittedTicket.title}. Sent to the Caretaker Active Queue.
                </div>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;