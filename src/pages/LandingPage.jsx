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