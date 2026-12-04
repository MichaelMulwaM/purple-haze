import React, { useState } from "react";

const VISITOR_ZONES = ["Common Areas", "Parking & Generator", "Gym & Pool"];

function LandingPage({ onNavigateToPortal, onSubmitVisitorReport }) {
  const [zone, setZone] = useState("Common Areas");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [photoName, setPhotoName] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const handleVisitorPhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setPhotoName("");
      setPhotoUrl("");
      return;
    }
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const payload = {
      zone,
      title: title.trim(),
      description: description.trim(),
      contactPhone: contactPhone.trim() || "Anonymous Visitor",
      photoName: photoName || null,
      createdAt: "Just now",
    };

    if (onSubmitVisitorReport) {
      onSubmitVisitorReport(payload);
    }

    setSubmittedTicket(payload);
    setTitle("");
    setDescription("");
    setContactPhone("");
    setPhotoName("");
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-compact">
        <div className="ph-container">
          <h1
            className="hero-title"
            style={{
              maxWidth: "780px",
              textTransform: "none",
            }}
          >
            Elevated living,
            <br />
            <span className="gold-accent">effortlessly maintained.</span>
          </h1>
          <p className="hero-subtitle">
            Log private apartment requests, track shared amenities in real time,
            and stay connected with on-site engineering around the clock.
          </p>

          <div className="hero-cta-row">
            <button
              type="button"
              className="btn-gold"
              style={{
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                fontSize: "0.78rem",
              }}
              onClick={onNavigateToPortal}
            >
              RESIDENT SIGN IN
            </button>
            <a
              href="#visitor-report"
              className="btn-ghost"
              style={{
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                fontSize: "0.78rem",
              }}
            >
              REPORT A VISITOR ISSUE ↓
            </a>
          </div>
        </div>
      </section>

      {/* How It Works — 3-Card System Overview */}
      <section id="how-it-works" style={{ padding: '2.25rem 0 1.25rem' }}>
        <div className="ph-container">
          <div style={{ marginBottom: '1.25rem' }}>
            <span
              style={{
                display: 'inline-block',
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.09em',
                color: 'var(--accent-gold)',
                marginBottom: '0.3rem',
              }}
            >
              WORKFLOW
            </span>
            <h2
              style={{
                margin: '0 0 0.35rem',
                fontSize: 'clamp(1.35rem, 2.6vw, 1.75rem)',
                fontWeight: 700,
                letterSpacing: '-0.02em',
              }}
            >
              How It Works
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: '0.9rem',
                color: 'var(--text-secondary)',
              }}
            >
              A clear path from issue submission to resolution and monthly owner reporting.
            </p>
          </div>

                    <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '1.1rem',
            }}
          >
            <div className="ph-card" style={{ padding: '1.35rem' }}>
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.09em',
                  color: 'var(--accent-gold)',
                  marginBottom: '0.35rem',
                }}
              >
                01 • LOG REQUEST
              </div>
              <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.08rem' }}>
                Pinpoint Zone & Urgency
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.86rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.55,
                }}
              >
                Residents log unit or shared facility tickets with contact
                details and optional photos; visitors report shared-zone faults
                in seconds.
              </p>
            </div>

            <div className="ph-card" style={{ padding: '1.35rem' }}>
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.09em',
                  color: 'var(--accent-gold)',
                  marginBottom: '0.35rem',
                }}
              >
                02 • CARETAKER TRIAGE
              </div>
              <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.08rem' }}>
                Assign Technicians & Notes
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.86rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.55,
                }}
              >
                Maintenance admins review incoming tickets, attach inspection
                notes, and update live statuses from Pending to Solved.
              </p>
            </div>

            <div className="ph-card" style={{ padding: '1.35rem' }}>
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.09em',
                  color: 'var(--accent-gold)',
                  marginBottom: '0.35rem',
                }}
              >
                03 • OWNER OVERSIGHT
              </div>
              <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.08rem' }}>
                Monthly Logs & SLA Tracking
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.86rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.55,
                }}
              >
                Property leadership tracks monthly maintenance archives,
                category breakdowns, turnaround metrics, and CSV exports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Anonymous Visitor Issue Reporting */}
{/* Two-Column Visitor & Guest Reporting Section */}
      <section id="visitor-report" style={{ padding: '1.75rem 0 3rem' }}>
        <div className="ph-container">
          <div
            className="ph-card"
            style={{
              padding: '2rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2rem',
              alignItems: 'start',
            }}
          >
            {/* Left Column */}
            <div>
              <div
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  letterSpacing: '0.09em',
                  color: 'var(--accent-gold)',
                  marginBottom: '0.6rem',
                }}
              >
                VISITOR & GUEST REPORTING • NO ACCOUNT REQUIRED
              </div>

              <h2
                style={{
                  margin: '0 0 0.85rem',
                  fontSize: 'clamp(1.5rem, 2.8vw, 2rem)',
                  fontWeight: 700,
                  lineHeight: 1.2,
                  letterSpacing: '-0.02em',
                }}
              >
                Spotted an issue in a shared area?
              </h2>

              <p
                style={{
                  margin: '0 0 1.25rem',
                  fontSize: '0.9rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.6,
                }}
              >
                Visitors and guests can report building-wide issues—such as
                lift outages, lobby lighting, or parking gate faults—without
                signing in. Private apartment requests require a verified
                resident login.
              </p>

              <div
                style={{
                  padding: '0.9rem 1rem',
                  borderRadius: '10px',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.65rem',
                  fontSize: '0.82rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.5,
                }}
              >
                <span
                  style={{
                    color: 'var(--accent-gold)',
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  ⓘ
                </span>
                <span>
                  All visitor submissions go directly to the Maintenance Admin
                  queue for caretaker verification.
                </span>
              </div>

              {submittedReceipt && (
                <div
                  style={{
                    marginTop: '1rem',
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    border: '1px solid rgba(52, 211, 153, 0.35)',
                    background: 'rgba(16, 185, 129, 0.1)',
                    fontSize: '0.84rem',
                  }}
                >
                  <strong>Visitor report received:</strong> “
                  {submittedReceipt.title}” in{' '}
                  <strong>{submittedReceipt.zone}</strong> has been queued for
                  caretaker review.
                </div>
              )}
            </div>

            {/* Right Column Form */}
            <div
              style={{
                padding: '1.35rem',
                borderRadius: '12px',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <form
                onSubmit={handleSubmit}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                }}
              >
                <div>
                  <label className="ph-label">SHARED ZONE</label>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                    }}
                  >
                    {VISITOR_ZONES.map((z) => (
                      <button
                        key={z}
                        type="button"
                        className={zone === z ? 'btn-gold' : 'btn-ghost'}
                        style={{
                          padding: '0.45rem 0.85rem',
                          fontSize: '0.8rem',
                        }}
                        onClick={() => setZone(z)}
                      >
                        {z}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="ph-label" htmlFor="vis-title">
                    ISSUE TITLE
                  </label>
                  <input
                    id="vis-title"
                    type="text"
                    className="ph-input"
                    placeholder="e.g., Main lobby lift #2 not stopping on 3rd floor"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="ph-label" htmlFor="vis-desc">
                    SHORT DESCRIPTION
                  </label>
                  <textarea
                    id="vis-desc"
                    rows={3}
                    className="ph-input"
                    placeholder="Briefly describe what you noticed and the floor or location..."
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
                    <label className="ph-label" htmlFor="vis-phone">
                      YOUR NAME / PHONE (OPTIONAL)
                    </label>
                    <input
                      id="vis-phone"
                      type="text"
                      className="ph-input"
                      placeholder="Optional for follow-up"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="ph-label" htmlFor="vis-photo">
                      ATTACH PHOTO (OPTIONAL)
                    </label>
                    <label
                      htmlFor="vis-photo"
                      className="ph-input"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        fontSize: '0.82rem',
                        fontWeight: 500,
                        color: photoName
                          ? 'var(--accent-gold)'
                          : 'var(--text-secondary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {photoName ? `✓ ${photoName}` : '+ Add Photo'}
                    </label>
                    <input
                      id="vis-photo"
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleVisitorPhotoChange}
                    />
                  </div>
                </div>

                


              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "0.75rem",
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
                    style={{ padding: "0.45rem 0.65rem", fontSize: "0.8rem" }}
                    onChange={handlePhotoChange}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-gold"
                style={{ width: "100%" }}
              >
                Submit Visitor Report
              </button>

              {submittedTicket && (
                <div
                  style={{
                    padding: "0.75rem 0.95rem",
                    borderRadius: "8px",
                    border: "1px solid rgba(52, 211, 153, 0.35)",
                    background: "rgba(16, 185, 129, 0.1)",
                    fontSize: "0.83rem",
                    color: "var(--text-primary)",
                  }}
                >
                  <strong>Report logged for {submittedTicket.zone}:</strong>{" "}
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
