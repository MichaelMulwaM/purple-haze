import React, { useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

const BUILDING_INVITE_CODE = 'PH-KILELESHWA-2026';

function mapFirebaseAuthError(err) {
  switch (err?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Check your details or use "Resident Sign Up" to register.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Switch to Sign In.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    default:
      return err?.message || 'Authentication failed. Please try again.';
  }
}

function SignInPage({
  onLoginSuccess,
  onRegisterResident,
  onBackToLanding,
}) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [unitNumber, setUnitNumber] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setSubmitting(true);

    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const userSnap = await getDoc(doc(db, 'users', cred.user.uid));

      if (!userSnap.exists()) {
        await signOut(auth);
        setError(
          'Your login exists, but no Purple Haze profile was found. Ask the Super Admin to finish provisioning your account.'
        );
        setSubmitting(false);
        return;
      }

      const profile = { id: cred.user.uid, ...userSnap.data() };

      if (profile.status === 'suspended') {
        await signOut(auth);
        setError('This account is currently suspended. Contact property management.');
        setSubmitting(false);
        return;
      }

      if (onLoginSuccess) {
        onLoginSuccess(profile);
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (inviteCode.trim().toUpperCase() !== BUILDING_INVITE_CODE) {
      setError(
        `Invalid building invite code. Use "${BUILDING_INVITE_CODE}" to register a resident account.`
      );
      return;
    }

    const cleanedDigits = unitNumber.replace(/\D/g, '');

    if (
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !cleanedDigits ||
      !password.trim()
    ) {
      setError('Please complete all fields including your apartment number.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    const formattedUnit = `Apt A-${cleanedDigits.padStart(3, '0')}`;

    setSubmitting(true);
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const newResident = {
        id: cred.user.uid,
        name: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        unit: formattedUnit,
        role: 'resident',
        status: 'active',
      };

      await setDoc(doc(db, 'users', cred.user.uid), {
        ...newResident,
        createdAt: serverTimestamp(),
      });

      if (onRegisterResident) {
        onRegisterResident(newResident);
      } else if (onLoginSuccess) {
        onLoginSuccess(newResident);
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    setInfoMessage('');

    if (!email.trim()) {
      setError('Enter your registered email address first, then click Forgot Password.');
      return;
    }

    setSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfoMessage(`Password reset link sent to ${email.trim()}. Check your inbox.`);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section style={{ padding: '2.5rem 0 3.25rem' }}>
      <div className="ph-container" style={{ maxWidth: '520px' }}>
        <button
          type="button"
          className="btn-ghost"
          style={{
            padding: '0.45rem 0.85rem',
            fontSize: '0.8rem',
            marginBottom: '1rem',
          }}
          onClick={onBackToLanding}
        >
          ← Back to Overview
        </button>

        <div className="ph-card" style={{ padding: '1.85rem' }}>
          <span
            style={{
              display: 'inline-block',
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.09em',
              color: 'var(--accent-gold)',
              marginBottom: '0.45rem',
            }}
          >
            PURPLE HAZE • PORTAL ACCESS
          </span>

          <h1
            style={{
              margin: '0 0 0.4rem',
              fontSize: '1.5rem',
              fontWeight: 700,
              letterSpacing: '-0.02em',
            }}
          >
            {mode === 'signin' ? 'Sign in to Purple Haze' : 'Create Resident Account'}
          </h1>
          <p
            style={{
              margin: '0 0 1.25rem',
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.55,
            }}
          >
            {mode === 'signin'
              ? 'Sign in with a registered Resident or Admin account.'
              : 'Register a resident account with your phone number, apartment unit, and building invite code.'}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.5rem',
              padding: '0.3rem',
              borderRadius: '10px',
              background: 'var(--bg-canvas)',
              border: '1px solid var(--border-subtle)',
              marginBottom: '1.25rem',
            }}
          >
            <button
              type="button"
              className={mode === 'signin' ? 'btn-gold' : 'btn-ghost'}
              style={{ border: 'none', padding: '0.55rem', fontSize: '0.84rem' }}
              onClick={() => {
                setMode('signin');
                setError('');
                setInfoMessage('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={mode === 'signup' ? 'btn-gold' : 'btn-ghost'}
              style={{ border: 'none', padding: '0.55rem', fontSize: '0.84rem' }}
              onClick={() => {
                setMode('signup');
                setError('');
                setInfoMessage('');
              }}
            >
              Resident Sign Up
            </button>
          </div>

          {error && (
            <div
              style={{
                padding: '0.75rem 0.9rem',
                borderRadius: '8px',
                border: '1px solid rgba(248, 113, 113, 0.4)',
                background: 'rgba(239, 68, 68, 0.1)',
                color: '#FCA5A5',
                fontSize: '0.82rem',
                marginBottom: '1rem',
              }}
            >
              {error}
            </div>
          )}

          {infoMessage && (
            <div
              style={{
                padding: '0.75rem 0.9rem',
                borderRadius: '8px',
                border: '1px solid rgba(52, 211, 153, 0.35)',
                background: 'rgba(16, 185, 129, 0.1)',
                color: '#6EE7B7',
                fontSize: '0.82rem',
                marginBottom: '1rem',
              }}
            >
              {infoMessage}
            </div>
          )}

          {mode === 'signin' ? (
            <form
              onSubmit={handleSignInSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}
            >
              <div>
                <label className="ph-label" htmlFor="login-email">
                  EMAIL ADDRESS
                </label>
                <input
                  id="login-email"
                  type="email"
                  className="ph-input"
                  placeholder="Enter registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <label className="ph-label" htmlFor="login-password">
                    PASSWORD
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    disabled={submitting}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      padding: 0,
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: 'var(--accent-gold)',
                      cursor: 'pointer',
                      marginBottom: '0.35rem',
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  id="login-password"
                  type="password"
                  className="ph-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn-gold"
                style={{ width: '100%' }}
                disabled={submitting}
              >
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleSignUpSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
            >
              <div>
                <label className="ph-label" htmlFor="reg-name">
                  FULL NAME
                </label>
                <input
                  id="reg-name"
                  type="text"
                  className="ph-input"
                  placeholder="Resident full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <label className="ph-label" htmlFor="reg-phone">
                    PHONE NUMBER
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    className="ph-input"
                    placeholder="+254 7XX XXX XXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="ph-label" htmlFor="reg-unit">
                    APARTMENT / UNIT
                  </label>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      borderRadius: '10px',
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-canvas)',
                      overflow: 'hidden',
                    }}
                  >
                    <span
                      style={{
                        padding: '0 0.65rem',
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        color: 'var(--accent-gold)',
                        borderRight: '1px solid var(--border-subtle)',
                        whiteSpace: 'nowrap',
                        userSelect: 'none',
                      }}
                    >
                      Apt A-
                    </span>
                    <input
                      id="reg-unit"
                      type="text"
                      inputMode="numeric"
                      maxLength={3}
                      className="ph-input"
                      style={{
                        border: 'none',
                        borderRadius: 0,
                        boxShadow: 'none',
                      }}
                      placeholder="001"
                      value={unitNumber}
                      onChange={(e) =>
                        setUnitNumber(e.target.value.replace(/\D/g, '').slice(0, 3))
                      }
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="ph-label" htmlFor="reg-email">
                  EMAIL ADDRESS
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className="ph-input"
                  placeholder="resident@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <label className="ph-label" htmlFor="reg-invite">
                    BUILDING INVITE CODE
                  </label>
                  <input
                    id="reg-invite"
                    type="text"
                    className="ph-input"
                    placeholder="PH-KILELESHWA-2026"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="ph-label" htmlFor="reg-pass">
                    PASSWORD (MIN 6 CHARS)
                  </label>
                  <input
                    id="reg-pass"
                    type="password"
                    className="ph-input"
                    placeholder="Create password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-gold"
                style={{ width: '100%' }}
                disabled={submitting}
              >
                {submitting ? 'Creating Account...' : 'Create Resident Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export default SignInPage;