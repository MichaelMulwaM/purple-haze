import React, { useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import {
  formatApartmentNumber,
  isValidApartmentNumber,
} from '../utils/apartmentFormat';

const googleProvider = new GoogleAuthProvider();

const withTimeout = (promise, ms = 12000) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(
        () =>
          reject(
            new Error(
              'Request timed out. Check your internet connection and Firestore rules.'
            )
          ),
        ms
      )
    ),
  ]);

async function notifyAdminOfNewResident({ name, unit, email, source }) {
  const notifId = `NTF-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  await setDoc(doc(db, 'notifications', notifId), {
    id: notifId,
    targetRole: 'admin',
    targetUserId: null,
    targetUnit: null,
    title: 'New Resident Awaiting Approval',
    message: `${name} (${unit}) registered via ${source} (${email}). Open Residents to approve.`,
    ticketId: null,
    createdAt: serverTimestamp(),
  });
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

function SignInPage({ onLoginSuccess, onBackToLanding }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleUnitBlur = () => {
    const formatted = formatApartmentNumber(unit);
    if (formatted) setUnit(formatted);
  };

  const handleGoogleAuth = async () => {
    if (loading) return;
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const cred = await withTimeout(signInWithPopup(auth, googleProvider));
      const userRef = doc(db, 'users', cred.user.uid);
      const snap = await withTimeout(getDoc(userRef));

      if (snap.exists()) {
        const profile = { id: cred.user.uid, ...snap.data() };
        if (profile.status === 'pending_approval') {
          await signOut(auth);
          setError('Your Google account is awaiting Maintenance Admin approval.');
          return;
        }
        if (profile.status === 'suspended') {
          await signOut(auth);
          setError('This account has been suspended.');
          return;
        }
        onLoginSuccess?.(profile);
        return;
      }

      const formattedUnit = formatApartmentNumber(unit) || 'Apt A-001';
      const newProfile = {
        id: cred.user.uid,
        name: cred.user.displayName || name.trim() || 'Resident',
        email: (cred.user.email || '').toLowerCase(),
        phone: phone.trim() || cred.user.phoneNumber || '',
        unit: formattedUnit,
        role: 'resident',
        status: 'pending_approval',
        createdAt: serverTimestamp(),
      };

      await withTimeout(setDoc(userRef, newProfile));

      try {
        await withTimeout(
          notifyAdminOfNewResident({
            name: newProfile.name,
            unit: formattedUnit,
            email: newProfile.email,
            source: 'Google',
          }),
          6000
        );
      } catch (notifErr) {
        console.warn('Admin notification warning:', notifErr.message);
      }

      await signOut(auth);
      setMode('login');
      setSuccessMsg(
        `Registered with Google for ${formattedUnit}. A Maintenance Admin has been notified to approve your account.`
      );
    } catch (err) {
      setError(err?.message || 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const cred = await withTimeout(
          signInWithEmailAndPassword(auth, email.trim(), password)
        );
        const snap = await withTimeout(getDoc(doc(db, 'users', cred.user.uid)));
        if (!snap.exists()) {
          await signOut(auth);
          setError('No Purple Haze profile found for this account.');
          return;
        }
        const profile = { id: cred.user.uid, ...snap.data() };
        if (profile.status === 'pending_approval') {
          await signOut(auth);
          setError(
            'Your account is awaiting Maintenance Admin approval before you can sign in.'
          );
          return;
        }
        if (profile.status === 'suspended') {
          await signOut(auth);
          setError('This account has been suspended.');
          return;
        }
        onLoginSuccess?.(profile);
      } else {
        const formattedUnit = formatApartmentNumber(unit);
        if (!isValidApartmentNumber(formattedUnit)) {
          setError('Please enter a valid apartment number between 001 and 250.');
          return;
        }

        const cred = await withTimeout(
          createUserWithEmailAndPassword(auth, email.trim(), password)
        );

        const newProfile = {
          id: cred.user.uid,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          unit: formattedUnit,
          role: 'resident',
          status: 'pending_approval',
          createdAt: serverTimestamp(),
        };

        try {
          await withTimeout(setDoc(doc(db, 'users', cred.user.uid), newProfile));
        } catch (profileErr) {
          await cred.user.delete().catch(() => {});
          throw profileErr;
        }

        try {
          await withTimeout(
            notifyAdminOfNewResident({
              name: newProfile.name,
              unit: formattedUnit,
              email: newProfile.email,
              source: 'Email',
            }),
            6000
          );
        } catch (notifErr) {
          console.warn('Admin notification warning:', notifErr.message);
        }

        await signOut(auth);
        setMode('login');
        setPassword('');
        setSuccessMsg(
          `Account created for ${formattedUnit}. A Maintenance Admin has been notified to approve your account.`
        );
      }
    } catch (err) {
      if (err?.code === 'auth/email-already-in-use') {
        setError(
          'That email already has an account. Switch to Sign In, or delete the test user in Firebase Auth to register again.'
        );
      } else {
        setError(
          err?.code ? `${err.code}: ${err.message}` : err?.message || 'Authentication failed.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section style={{ padding: '3rem 1rem' }}>
      <div className="ph-container" style={{ maxWidth: '460px' }}>
        <div className="ph-card" style={{ padding: '1.75rem' }}>
          <div style={{ marginBottom: '1.25rem' }}>
            <span className="ph-role-pill">Purple Haze Portal</span>
            <h1 style={{ margin: '0.45rem 0 0.25rem', fontSize: '1.45rem' }}>
              {mode === 'login' ? 'Sign In' : 'Create Resident Account'}
            </h1>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {mode === 'login'
                ? 'Access your Purple Haze workspace.'
                : 'Enter Apt A-001 to Apt A-250. A caretaker approves new accounts.'}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
          >
            {mode === 'register' && (
              <>
                <div>
                  <label className="ph-label" htmlFor="auth-name">FULL NAME</label>
                  <input
                    id="auth-name"
                    type="text"
                    className="ph-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="ph-label" htmlFor="auth-unit">
                    APARTMENT NUMBER (1 – 250)
                  </label>
                  <input
                    id="auth-unit"
                    type="text"
                    className="ph-input"
                    placeholder="1 or 10 → Apt A-001"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    onBlur={handleUnitBlur}
                    required
                  />
                </div>
                <div>
                  <label className="ph-label" htmlFor="auth-phone">PHONE</label>
                  <input
                    id="auth-phone"
                    type="tel"
                    className="ph-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </>
            )}

            <div>
              <label className="ph-label" htmlFor="auth-email">EMAIL</label>
              <input
                id="auth-email"
                type="email"
                className="ph-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="ph-label" htmlFor="auth-password">PASSWORD</label>
              <input
                id="auth-password"
                type="password"
                className="ph-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && <div style={{ fontSize: '0.82rem', color: '#FCA5A5' }}>{error}</div>}
            {successMsg && <div style={{ fontSize: '0.82rem', color: '#34D399' }}>{successMsg}</div>}

            <button type="submit" className="btn-gold" disabled={loading}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>

            <div
              style={{
                textAlign: 'center',
                fontSize: '0.72rem',
                letterSpacing: '0.08em',
                color: 'var(--text-secondary)',
                margin: '0.1rem 0',
              }}
            >
              OR
            </div>

            <button
              type="button"
              className="btn-ghost"
              disabled={loading}
              onClick={handleGoogleAuth}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.6rem',
                fontWeight: 600,
                padding: '0.65rem 1rem',
              }}
            >
              <GoogleLogo />
              <span>
                {mode === 'login' ? 'Continue with Google' : 'Sign up with Google'}
              </span>
            </button>
          </form>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: '1.1rem',
              fontSize: '0.82rem',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
                setSuccessMsg('');
              }}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                color: 'var(--accent-gold)',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              {mode === 'login' ? 'New resident? Create account' : 'Already approved? Sign in'}
            </button>
            <button
              type="button"
              onClick={onBackToLanding}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                color: 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              ← Overview
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SignInPage;