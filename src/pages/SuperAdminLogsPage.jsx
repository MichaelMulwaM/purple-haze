import React, { useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';

const MONTH_TABS = [
  { key: '2026-12', label: 'DEC 2026' },
  { key: '2026-11', label: 'NOV 2026' },
  { key: '2026-10', label: 'OCT 2026' },
  { key: 'older', label: 'OLDER MONTHS' },
];

function SuperAdminLogsPage({
  tickets = [],
  accounts = [],
  onCreateAdminAccount,
  onBackToOverview,
}) {
  const [activeMonth, setActiveMonth] = useState('2026-12');
  const [zoneFilter, setZoneFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [inspectedTicket, setInspectedTicket] = useState(null);
  const [showFullPhoto, setShowFullPhoto] = useState(false);

  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const [adminRole, setAdminRole] = useState('admin');
  const [adminMessage, setAdminMessage] = useState('');

  const monthFiltered = tickets.filter((t) => {
    if (activeMonth === 'older') {
      return t.monthKey && !['2026-12', '2026-11', '2026-10'].includes(t.monthKey);
    }
    return t.monthKey === activeMonth || !t.monthKey;
  });

  const filteredLogs = monthFiltered.filter((t) => {
    const matchesZone = zoneFilter === 'All' || t.zone === zoneFilter;
    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q) ||
      (t.unit && t.unit.toLowerCase().includes(q));
    return matchesZone && matchesStatus && matchesSearch;
  });

  const handleCreateAdmin = (e) => {
    e.preventDefault();
    if (!adminName.trim() || !adminEmail.trim() || !adminPhone.trim()) return;

    const newAdmin = {
      id: `STF-${Math.floor(100 + Math.random() * 900)}`,
      name: adminName.trim(),
      email: adminEmail.trim(),
      phone: adminPhone.trim(),
      unit: 'Facility Desk',
      role: adminRole,
      status: 'active',
    };

    if (onCreateAdminAccount) {
      onCreateAdminAccount(newAdmin);
    }
    setAdminMessage(`Created ${newAdmin.name} (${newAdmin.phone}) — ${newAdmin.email}`);
    setAdminName('');
    setAdminEmail('');
    setAdminPhone('');
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'Zone', 'Unit', 'Issue', 'Urgency', 'Status', 'Phone', 'Month'];
    const rows = filteredLogs.map((t) => [
      t.id,
      `"${(t.zone || '').replace(/"/g, '""')}"`,
      `"${(t.unit || '').replace(/"/g, '""')}"`,
      `"${(t.title || '').replace(/"/g, '""')}"`,
      t.urgency || '',
      t.status || '',
      `"${(t.contactPhone || '').replace(/"/g, '""')}"`,
      t.monthKey || '',
    ]);
    const csv =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csv);
    link.download = `purple-haze-logs-${activeMonth}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };