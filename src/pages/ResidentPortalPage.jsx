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
