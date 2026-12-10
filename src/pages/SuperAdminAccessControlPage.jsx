import React, { useMemo, useState } from 'react';
import PaginationControls from '../components/PaginationControls';
import WorkspaceQuickActions from '../components/WorkspaceQuickActions';

const PAGE_SIZE = 8;

function SuperAdminAccessControlPage({
  currentUser = null,
  accounts = [],
  onCreateAdminAccount,
  onToggleAccountStatus,
  onSignOut,
}) {
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminRole, setAdminRole] = useState('admin');
  const [staffFeedback, setStaffFeedback] = useState('');
  const [staffSearch, setStaffSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const staffAccounts = useMemo(() => {
    const q = staffSearch.trim().toLowerCase();
    return accounts
      .filter((acc) => acc.role === 'admin' || acc.role === 'super_admin')
      .filter(
        (acc) =>
          !q ||
          (acc.name || '').toLowerCase().includes(q) ||
          (acc.email || '').toLowerCase().includes(q) ||
          (acc.phone || '').toLowerCase().includes(q)
      );
  }, [accounts, staffSearch]);

  const paginatedStaff = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return staffAccounts.slice(start, start + PAGE_SIZE);
  }, [staffAccounts, currentPage]);

  const handleAddStaff = (e) => {
    e.preventDefault();
    if (
      !adminName.trim() ||
      !adminEmail.trim() ||
      !adminPhone.trim() ||
      adminPassword.length < 6
    ) {
      setStaffFeedback(
        'Please fill all fields and provide a password of at least 6 characters.'
      );
      return;
    }

    const created = {
      id: `STF-${Math.floor(100 + Math.random() * 899)}`,
      name: adminName.trim(),
      email: adminEmail.trim(),
      phone: adminPhone.trim(),
      password: adminPassword,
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
    setAdminPassword('');
    setAdminRole('admin');
    setCurrentPage(1);
    setStaffFeedback(
      `Provisioned ${created.name} (${created.phone}) with ${
        created.role === 'super_admin' ? 'Super Admin' : 'Maintenance Admin'
      } access.`
    );
  };

  return (
    <section style={{ padding: '1.5rem 0 3rem' }}>
      <div className="ph-container">
        <div className="ph-workspace-topbar">
          <div>
            <div className="ph-workspace-meta">
              <span className="ph-role-pill">
                Access Control • Super Admin Only
              </span>
              <span
                style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}
              >
                {staffAccounts.length} staff accounts
              </span>
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: 'clamp(1.35rem, 2.6vw, 1.7rem)',
                fontWeight: 700,
                letterSpacing: '-0.02em',
              }}
            >
              Admin Access & Staff Directory
            </h1>
            <p
              style={{
                margin: '0.2rem 0 0',
                fontSize: '0.84rem',
                color: 'var(--text-secondary)',
              }}
            >
              Provision caretaker and management logins, and activate or suspend
              staff permissions.
            </p>
          </div>

          <WorkspaceQuickActions onSignOut={onSignOut} />
        </div>

        {/* Create Admin Account Form */}
        <div
          className="ph-card"
          style={{ padding: '1.5rem', marginBottom: '1.5rem' }}
        >
          <div style={{ marginBottom: '1rem' }}>
            <span
              style={{
                display: 'inline-block',
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.09em',
                color: 'var(--accent-gold)',
                marginBottom: '0.25rem',
              }}
            >
              PROVISION NEW STAFF LOGIN
            </span>
            <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>
              Create Admin Account
            </h2>
          </div>

          {staffFeedback && (
            <div
              style={{
                padding: '0.75rem 0.95rem',
                borderRadius: '8px',
                border: '1px solid rgba(52, 211, 153, 0.35)',
                background: 'rgba(16, 185, 129, 0.1)',
                fontSize: '0.84rem',
                marginBottom: '1rem',
              }}
            >
              {staffFeedback}
            </div>
          )}

          <form
            onSubmit={handleAddStaff}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '0.75rem',
              alignItems: 'end',
            }}
          >
            <div>
              <label className="ph-label" htmlFor="stf-name">
                STAFF FULL NAME
              </label>
              <input
                id="stf-name"
                type="text"
                className="ph-input"
                placeholder="e.g., Joseph Kamau"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="ph-label" htmlFor="stf-email">
                WORK EMAIL
              </label>
              <input
                id="stf-email"
                type="email"
                className="ph-input"
                placeholder="kamau@purplehaze.co.ke"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="ph-label" htmlFor="stf-phone">
                PHONE NUMBER
              </label>
              <input
                id="stf-phone"
                type="tel"
                className="ph-input"
                placeholder="+254 722 111 222"
                value={adminPhone}
                onChange={(e) => setAdminPhone(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="ph-label" htmlFor="stf-password">
                INITIAL PASSWORD
              </label>
              <input
                id="stf-password"
                type="password"
                className="ph-input"
                placeholder="Min 6 characters"
                minLength={6}
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="ph-label" htmlFor="stf-role">
                ADMIN ROLE
              </label>
              <select
                id="stf-role"
                className="ph-input"
                value={adminRole}
                onChange={(e) => setAdminRole(e.target.value)}
              >
                <option value="admin">Maintenance Admin</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>

            <button
              type="submit"
              className="btn-gold"
              style={{ padding: '0.65rem 1rem', fontSize: '0.84rem' }}
            >
              + Create Admin Account
            </button>
          </form>
        </div>

        {/* Admin List (Max 8 per page) */}
        <div className="ph-card" style={{ padding: '1.5rem' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '1rem',
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>
                All Admins & Caretakers ({staffAccounts.length})
              </h2>
              <p
                style={{
                  margin: '0.2rem 0 0',
                  fontSize: '0.82rem',
                  color: 'var(--text-secondary)',
                }}
              >
                Signed in as {currentUser?.name || 'Super Admin'}
              </p>
            </div>

            <input
              type="text"
              className="ph-input"
              style={{
                width: '220px',
                padding: '0.45rem 0.75rem',
                fontSize: '0.82rem',
              }}
              placeholder="Search name, email, phone..."
              value={staffSearch}
              onChange={(e) => {
                setStaffSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <div className="ph-table-wrap">
            <table className="ph-table" style={{ fontSize: '0.85rem' }}>
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedStaff.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      style={{
                        padding: '1.2rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      No admin accounts match your search.
                    </td>
                  </tr>
                ) : (
                  paginatedStaff.map((acc, index) => (
                    <tr key={acc.id}>
                      <td
                        style={{
                          fontWeight: 700,
                          color: 'var(--text-secondary)',
                          fontSize: '0.8rem',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {(currentPage - 1) * PAGE_SIZE + index + 1}
                      </td>
                      <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {acc.name}
                      </td>
                      <td>{acc.email}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{acc.phone}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {acc.role === 'super_admin'
                          ? 'Super Admin'
                          : 'Maintenance Admin'}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            padding: '0.2rem 0.55rem',
                            borderRadius: '999px',
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            background:
                              acc.status === 'active'
                                ? 'rgba(16, 185, 129, 0.14)'
                                : 'rgba(239, 68, 68, 0.14)',
                            color:
                              acc.status === 'active' ? '#34D399' : '#F87171',
                          }}
                        >
                          {acc.status === 'active' ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {acc.role === 'super_admin' ? (
                          <span
                            style={{
                              fontSize: '0.78rem',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            Primary Owner
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="btn-ghost"
                            style={{
                              padding: '0.35rem 0.7rem',
                              fontSize: '0.76rem',
                            }}
                            onClick={() =>
                              onToggleAccountStatus &&
                              onToggleAccountStatus(acc.id)
                            }
                          >
                            {acc.status === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <PaginationControls
            currentPage={currentPage}
            totalItems={staffAccounts.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
            itemLabel="admins"
          />
        </div>
      </div>
    </section>
  );
}

export default SuperAdminAccessControlPage;