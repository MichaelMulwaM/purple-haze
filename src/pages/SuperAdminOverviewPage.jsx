import React, { useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import UrgencyBadge from '../components/UrgencyBadge';

const ZONES_LIST = [
  'Apartment / Unit (Private)',
  'Common Areas',
  'Parking & Generator',
  'Gym & Pool',
];

function SuperAdminOverviewPage({
  tickets = [],
  accounts = [],
  onCreateAdminAccount,
  onToggleAccountStatus,
  onOpenLogs,
}) {
  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const [adminRole, setAdminRole] = useState('admin');
  const [staffFeedback, setStaffFeedback] = useState('');

  const monthTickets = tickets.filter((t) => t.monthKey === selectedMonth);
  const openTickets = monthTickets.filter((t) => t.status !== 'Solved');
  const urgentTickets = openTickets.filter(
    (t) => t.urgency === 'High' || t.urgency === 'Emergency'
  );
  const solvedCount = monthTickets.filter((t) => t.status === 'Solved').length;

  const staffAccounts = accounts.filter(
    (acc) => acc.role === 'admin' || acc.role === 'super_admin'
  );

  const handleAddStaff = (e) => {
    e.preventDefault();
    if (!adminName.trim() || !adminEmail.trim() || !adminPhone.trim()) return;

    const created = {
      id: `STF-${Math.floor(100 + Math.random() * 899)}`,
      name: adminName.trim(),
      email: adminEmail.trim(),
      phone: adminPhone.trim(),
      unit: 'Management / Desk',
      role: adminRole,
      status: 'active',
    };

    if (onCreateAdminAccount) {
      onCreateAdminAccount(created);
    }

    setAdminName('');
    setAdminEmail('');
    setAdminPhone('');
    setAdminRole('admin');
    setStaffFeedback(
      `Provisioned ${created.name} (${created.phone}) with ${
        created.role === 'super_admin' ? 'Super Admin' : 'Maintenance Admin'
      } access.`
    );
  };