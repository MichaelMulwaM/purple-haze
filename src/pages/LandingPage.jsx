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