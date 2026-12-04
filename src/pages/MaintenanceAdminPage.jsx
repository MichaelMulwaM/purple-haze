import React, { useEffect, useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Needs Follow-Up', 'Solved'];

const MONTH_LABELS = {
  '2026-12': 'December 2026',
  '2026-11': 'November 2026',
  '2026-10': 'October 2026',
};

function getMonthLabel(monthKey) {
  if (!monthKey) return 'December 2026';
  return MONTH_LABELS[monthKey] || monthKey;
}

function MaintenanceAdminPage({ tickets = [], onUpdateTicket, onOpenMonthlyLogs }) {
  const [viewMode, setViewMode] = useState('recent8'); // 'recent8' | 'byMonth'
  const [monthFilter, setMonthFilter] = useState('All');
  const [zoneFilter, setZoneFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [showFullPhoto, setShowFullPhoto] = useState(false);

  const [statusDraft, setStatusDraft] = useState('Pending');
  const [noteDraft, setNoteDraft] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const availableMonths = Array.from(
    new Set(tickets.map((t) => t.monthKey || '2026-12'))
  );

  const filtered = tickets.filter((t) => {
    const tMonth = t.monthKey || '2026-12';
    const matchesMonth =
      viewMode !== 'byMonth' || monthFilter === 'All' || tMonth === monthFilter;
    const matchesZone = zoneFilter === 'All' || t.zone === zoneFilter;
    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q) ||
      (t.unit && t.unit.toLowerCase().includes(q));
    return matchesMonth && matchesZone && matchesStatus && matchesSearch;
  });

  const displayedTickets =
    viewMode === 'recent8' ? filtered.slice(0, 8) : filtered;

  const groupedByMonth = displayedTickets.reduce((acc, ticket) => {
    const key = ticket.monthKey || '2026-12';
    if (!acc[key]) acc[key] = [];
    acc[key].push(ticket);
    return acc;
  }, {});

  const selectedTicket = selectedId
    ? tickets.find((t) => t.id === selectedId) || null
    : null;

    useEffect(() => {
    if (selectedTicket) {
      setStatusDraft(selectedTicket.status);
      setNoteDraft(selectedTicket.caretakerNote || '');
      setSavedNotice('');
      setShowFullPhoto(false);
    }
  }, [selectedTicket]);

  const handleSaveUpdate = (e) => {
    e.preventDefault();
    if (!selectedTicket) return;

    if (onUpdateTicket) {
      onUpdateTicket(selectedTicket.id, {
        status: statusDraft,
        caretakerNote: noteDraft.trim(),
      });
    }
    setSavedNotice(`Updated ${selectedTicket.id} (${statusDraft})`);
  };