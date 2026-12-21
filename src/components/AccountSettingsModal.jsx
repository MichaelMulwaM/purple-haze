import React, { useState } from 'react';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from 'firebase/auth';
import { auth } from '../firebase/config';

function AccountSettingsModal({ isOpen, currentUser, onClose }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  if (!isOpen) return null;

  const firebaseUser = auth.currentUser;
  const hasPasswordProvider = Boolean(
    firebaseUser?.providerData?.some(
      (provider) => provider.providerId === 'password'
    )
  );
  const isStaff =
    currentUser?.role === 'admin' || currentUser?.role === 'super_admin';

  const resetFormState = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setStatusMessage('');
  };

  const handleClose = () => {
    if (saving) return;
    resetFormState();
    onClose?.();
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');

    if (!firebaseUser || !firebaseUser.email) {
      setError('No active email/password session was found.');
      return;
    }

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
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
      setStatusMessage('Password updated successfully.');
    } catch (err) {
      const code = err?.code || '';
      if (
        code === 'auth/wrong-password' ||
        code === 'auth/invalid-credential'
      ) {
        setError('Your current password is incorrect.');
      } else if (code === 'auth/too-many-requests') {
        setError('Too many attempts. Wait a moment and try again.');
      } else {
        setError(err?.message || 'Could not update password.');
      }
    } finally {
      setSaving(false);
    }
  };

  const roleLabel =
    currentUser?.role === 'super_admin'
      ? 'Super Admin'
      : currentUser?.role === 'admin'
      ? 'Caretaker'
      : 'Resident';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ph-account-modal-title"
      onClick={handleClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: 'rgba(5, 7, 12, 0.78)',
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
          maxWidth: '480px',
          padding: '1.5rem',
          border: '1px solid var(--border-gold)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '0.75rem',
            marginBottom: '1.15rem',
          }}
        >
          <div>
            <div className="ph-role-pill" style={{ marginBottom: '0.35rem' }}>
              {roleLabel} • Account Security
            </div>
            <h2
              id="ph-account-modal-title"
              style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700 }}
            >
              Profile & Password
            </h2>
          </div>

          <button
            type="button"
            className="btn-ghost"
            onClick={handleClose}
            style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
          >
            ✕
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '0.75rem',
            padding: '0.9rem 1rem',
            borderRadius: '10px',
            background: 'var(--bg-canvas)',
            border: '1px solid var(--border-subtle)',
            marginBottom: '1.15rem',
            fontSize: '0.84rem',
          }}
        >
          <div>
            <div className="ph-label">NAME</div>
            <div style={{ fontWeight: 600 }}>
              {currentUser?.name || firebaseUser?.displayName || 'User'}
            </div>
          </div>

          <div>
            <div className="ph-label">{isStaff ? 'ROLE / DESK' : 'APARTMENT'}</div>
            <div style={{ fontWeight: 600 }}>
              {isStaff ? `${roleLabel} Desk` : currentUser?.unit || 'Apt A-001'}
            </div>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <div className="ph-label">EMAIL</div>
            <div style={{ fontWeight: 600, color: 'var(--accent-gold)' }}>
              {currentUser?.email || firebaseUser?.email || 'Not available'}
            </div>
          </div>
        </div>

        {hasPasswordProvider ? (
          <form
            onSubmit={handlePasswordUpdate}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem',
            }}
          >
            <div>
              <label className="ph-label" htmlFor="ph-current-password">
                CURRENT PASSWORD
              </label>
              <input
                id="ph-current-password"
                type="password"
                className="ph-input"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="ph-label" htmlFor="ph-new-password">
                NEW PASSWORD
              </label>
              <input
                id="ph-new-password"
                type="password"
                className="ph-input"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="ph-label" htmlFor="ph-confirm-password">
                CONFIRM NEW PASSWORD
              </label>
              <input
                id="ph-confirm-password"
                type="password"
                className="ph-input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div style={{ fontSize: '0.82rem', color: '#FCA5A5' }}>
                {error}
              </div>
            )}
            {statusMessage && (
              <div style={{ fontSize: '0.82rem', color: '#34D399' }}>
                {statusMessage}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '0.6rem',
                marginTop: '0.25rem',
              }}
            >
              <button
                type="button"
                className="btn-ghost"
                onClick={handleClose}
                disabled={saving}
              >
                Close
              </button>
              <button type="submit" className="btn-gold" disabled={saving}>
                {saving ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        ) : (
          <div>
            <div
              style={{
                padding: '0.9rem 1rem',
                borderRadius: '10px',
                border: '1px solid var(--border-gold)',
                background: 'var(--bg-canvas)',
                fontSize: '0.84rem',
                lineHeight: 1.55,
                color: 'var(--text-secondary)',
                marginBottom: '1rem',
              }}
            >
              <strong style={{ color: 'var(--accent-gold)' }}>
                Managed via Google Sign-In:
              </strong>{' '}
              This account does not have an email/password credential in Purple
              Haze. Manage your password or 2-step verification directly in your
              Google Account.
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn-gold"
                onClick={handleClose}
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AccountSettingsModal;