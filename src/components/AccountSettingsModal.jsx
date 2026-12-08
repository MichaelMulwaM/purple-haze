import React, { useState } from 'react';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from 'firebase/auth';
import { auth } from '../firebase/config';

const ROLE_LABELS = {
  resident: 'Resident',
  admin: 'Maintenance Admin (Caretaker)',
  super_admin: 'Super Admin',
};

function mapPasswordError(err) {
  switch (err?.code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Your current password is incorrect.';
    case 'auth/weak-password':
      return 'New password must be at least 6 characters long.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/requires-recent-login':
      return 'Please sign out and sign back in before changing your password.';
    default:
      return err?.message || 'Could not update password. Please try again.';
  }
}

function AccountSettingsModal({ isOpen, onClose, currentUser }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  if (!isOpen || !currentUser) return null;

  const handleClose = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess('');
    if (onClose) onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    if (currentPassword === newPassword) {
      setError('New password must be different from your current password.');
      return;
    }

    const firebaseUser = auth.currentUser;
    if (!firebaseUser || !firebaseUser.email) {
      setError('Active session not found. Please sign in again.');
      return;
    }

    setSaving(true);
    try {
      const credential = EmailAuthProvider.credential(
        firebaseUser.email,
        currentPassword
      );
      await reauthenticateWithCredential(firebaseUser, credential);
      await updatePassword(firebaseUser, newPassword);

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess('Password updated successfully. Use your new password next time you sign in.');
    } catch (err) {
      setError(mapPasswordError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-settings-title"
      onClick={handleClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: 'rgba(6, 8, 15, 0.78)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        className="ph-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '460px',
          padding: '1.65rem',
          position: 'relative',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-block',
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.09em',
                color: 'var(--accent-gold)',
                marginBottom: '0.25rem',
              }}
            >
              ACCOUNT SETTINGS • SECURITY
            </span>
            <h2
              id="account-settings-title"
              style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}
            >
              Profile & Password
            </h2>
          </div>

          <button
            type="button"
            className="btn-ghost"
            style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
            onClick={handleClose}
            aria-label="Close account settings"
          >
            ✕
          </button>
        </div>

        {/* Read-only Profile Summary */}
        <div
          style={{
            padding: '0.85rem 1rem',
            borderRadius: '10px',
            border: '1px solid var(--border-subtle)',
            background: 'var(--bg-canvas)',
            fontSize: '0.82rem',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.55rem 0.85rem',
            marginBottom: '1.2rem',
          }}
        >
          <div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
              FULL NAME
            </div>
            <div style={{ fontWeight: 600 }}>{currentUser.name}</div>
          </div>

          <div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
              UNIT / ASSIGNMENT
            </div>
            <div style={{ fontWeight: 600, color: 'var(--accent-gold)' }}>
              {currentUser.unit || 'Management / Desk'}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
              ROLE
            </div>
            <div style={{ fontWeight: 600 }}>
              {ROLE_LABELS[currentUser.role] || currentUser.role}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
              EMAIL
            </div>
            <div style={{ fontWeight: 600, wordBreak: 'break-all' }}>
              {currentUser.email}
            </div>
          </div>
        </div>

        {error && (
          <div
            style={{
              padding: '0.7rem 0.85rem',
              borderRadius: '8px',
              border: '1px solid rgba(248, 113, 113, 0.4)',
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#FCA5A5',
              fontSize: '0.8rem',
              marginBottom: '0.95rem',
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            style={{
              padding: '0.7rem 0.85rem',
              borderRadius: '8px',
              border: '1px solid rgba(52, 211, 153, 0.35)',
              background: 'rgba(16, 185, 129, 0.1)',
              color: '#6EE7B7',
              fontSize: '0.8rem',
              marginBottom: '0.95rem',
            }}
          >
            {success}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
        >
          <div>
            <label className="ph-label" htmlFor="acct-current-pass">
              CURRENT PASSWORD
            </label>
            <input
              id="acct-current-pass"
              type="password"
              className="ph-input"
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="ph-label" htmlFor="acct-new-pass">
              NEW PASSWORD (MIN 6 CHARS)
            </label>
            <input
              id="acct-new-pass"
              type="password"
              className="ph-input"
              placeholder="Enter new password"
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="ph-label" htmlFor="acct-confirm-pass">
              CONFIRM NEW PASSWORD
            </label>
            <input
              id="acct-confirm-pass"
              type="password"
              className="ph-input"
              placeholder="Re-enter new password"
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.6rem',
              marginTop: '0.35rem',
            }}
          >
            <button
              type="button"
              className="btn-ghost"
              style={{ padding: '0.55rem 1rem', fontSize: '0.82rem' }}
              onClick={handleClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-gold"
              style={{ padding: '0.55rem 1.1rem', fontSize: '0.82rem' }}
              disabled={saving}
            >
              {saving ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AccountSettingsModal;