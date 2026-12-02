import React, { useState } from 'react';

const SHARED_ZONES = ['Common Areas', 'Parking & Generator', 'Gym & Pool'];

export function LandingPage({ onNavigateToPortal, onSubmitVisitorReport }) {
  const [zone, setZone] = useState('Common Areas');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState('');

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    setPhotoName(file ? file.name : '');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    onSubmitVisitorReport({
      zone,
      title: title.trim(),
      description: description.trim(),
      contact: contact.trim(),
      photoName,
    });

    setTitle('');
    setDescription('');
    setContact('');
    setPhotoName('');
    setSubmittedMessage(
      'Visitor report sent to the Maintenance Admin queue for caretaker verification.'
    );
  };

  return (
    <div>
      <section className="hero-compact">
        <div className="container">
          <span className="badge badge-active">
            Kileleshwa, Nairobi • Purple Haze Residences
          </span>
          <h1>
            Elevated living, <span>effortlessly maintained.</span>
          </h1>
          <p>
            Log private apartment requests, track shared amenities, and keep
            facility records organized across Purple Haze.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-gold"
              onClick={onNavigateToPortal}
            >
              Resident Sign In
            </button>
            <a href="#visitor-report" className="btn btn-ghost">
              Report a Visitor Issue ↓
            </a>
          </div>

          <div className="status-strip">
            <span>Kileleshwa, Nairobi • Purple Haze Residences</span>
            <span>Caretaker & Maintenance Desk Open</span>
            <span>Private & Shared Requests • Direct WhatsApp Support</span>
          </div>
        </div>
      </section>

      <section
        id="visitor-report"
        className="container"
        style={{ paddingTop: '2rem' }}
      >
        <div
          className="card"
          style={{
            padding: '1.5rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '1.5rem',
          }}
        >
          <div>
            <div
              style={{
                fontSize: '0.75rem',
                color: 'var(--accent-gold)',
                fontWeight: 600,
                marginBottom: '0.4rem',
              }}
            >
              VISITOR & GUEST REPORTING • NO ACCOUNT REQUIRED
            </div>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '0.6rem' }}>
              Spotted an issue in a shared area?
            </h2>
            <p
              style={{
                color: 'var(--text-secondary)',
                fontSize: '0.9rem',
                marginBottom: '1rem',
              }}
            >
              Visitors and guests can report shared facility issues—such as
              lift faults, lobby lighting, or parking gate trouble—without an
              account. Private unit requests require a verified resident login.
            </p>
            <div
              style={{
                padding: '0.75rem',
                borderRadius: '8px',
                backgroundColor: 'var(--bg-inset)',
                border: '1px solid var(--border-subtle)',
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
              }}
            >
              All visitor submissions appear in the Maintenance Admin Active
              Queue for caretaker verification.
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            style={{ display: 'grid', gap: '0.85rem' }}
          >
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.76rem',
                  color: 'var(--text-muted)',
                  marginBottom: '0.4rem',
                }}
              >
                SHARED ZONE
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {SHARED_ZONES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setZone(item)}
                    className={`btn ${zone === item ? 'btn-gold' : 'btn-ghost'}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="visitor-title"
                style={{
                  display: 'block',
                  fontSize: '0.76rem',
                  color: 'var(--text-muted)',
                  marginBottom: '0.3rem',
                }}
              >
                ISSUE TITLE
              </label>
              <input
                id="visitor-title"
                type="text"
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Main lobby lift not stopping on 3rd floor"
                required
              />
            </div>

            <div>
              <label
                htmlFor="visitor-desc"
                style={{
                  display: 'block',
                  fontSize: '0.76rem',
                  color: 'var(--text-muted)',
                  marginBottom: '0.3rem',
                }}
              >
                SHORT DESCRIPTION
              </label>
              <textarea
                id="visitor-desc"
                className="textarea"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what you noticed and the exact shared location..."
                required
              />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: '0.75rem',
              }}
            >
              <div>
                <label
                  htmlFor="visitor-contact"
                  style={{
                    display: 'block',
                    fontSize: '0.76rem',
                    color: 'var(--text-muted)',
                    marginBottom: '0.3rem',
                  }}
                >
                  NAME / PHONE (OPTIONAL)
                </label>
                <input
                  id="visitor-contact"
                  type="text"
                  className="input"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Optional"
                />
              </div>

              <div>
                <label
                  htmlFor="visitor-photo"
                  style={{
                    display: 'block',
                    fontSize: '0.76rem',
                    color: 'var(--text-muted)',
                    marginBottom: '0.3rem',
                  }}
                >
                  ATTACH PHOTO (OPTIONAL)
                </label>
                <input
                  id="visitor-photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="input"
                />
                {photoName && (
                  <div
                    style={{
                      fontSize: '0.75rem',
                      color: 'var(--text-secondary)',
                      marginTop: '0.25rem',
                    }}
                  >
                    Selected: {photoName}
                  </div>
                )}
              </div>
            </div>

            {submittedMessage && (
              <div
                style={{
                  padding: '0.65rem 0.8rem',
                  borderRadius: '6px',
                  backgroundColor: 'var(--bg-inset)',
                  color: 'var(--accent-gold)',
                  fontSize: '0.84rem',
                }}
              >
                {submittedMessage}
              </div>
            )}

            <button type="submit" className="btn btn-gold">
              Submit Visitor Report
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;