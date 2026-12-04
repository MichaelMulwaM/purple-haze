import React, { useState } from 'react';

const BUILDING_INVITE_CODE = 'PH-KILELESHWA-2026';

function SignInPage({
  accounts = [],
  onLoginSuccess,
  onRegisterResident,
  onBackToLanding,
}) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [unit, setUnit] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');

  const handleSignInSubmit = (e) => {
    e.preventDefault();
    setError('');

    const matched = accounts.find(
      (acc) => acc.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!matched) {
      setError(
        'No account found with that email. Switch to "Resident Sign Up" to create a resident account, or have the Super Admin create an Admin account.'
      );
      return;
    }

    if (matched.status === 'suspended') {
      setError('This account is currently suspended.');
      return;
    }

    onLoginSuccess && onLoginSuccess(matched);
  };

  const handleSignUpSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (inviteCode.trim().toUpperCase() !== BUILDING_INVITE_CODE) {
      setError(
        `Invalid building invite code. Use "${BUILDING_INVITE_CODE}" to register a resident account.`
      );
      return;
    }

    if (!fullName.trim() || !email.trim() || !phone.trim() || !unit.trim() || !password.trim()) {
      setError('Please complete all fields including your phone number.');
      return;
    }

    const exists = accounts.some(
      (acc) => acc.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (exists) {
      setError('An account with this email already exists. Switch to Sign In.');
      return;
    }

    const newResident = {
      id: `RES-${Math.floor(1000 + Math.random() * 9000)}`,
      name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      unit: unit.trim(),
      role: 'resident',
      status: 'active',
    };

    onRegisterResident && onRegisterResident(newResident);
  };

  return (
    <section style={{ padding: '2.5rem 0 3.25rem' }}>
      <div className="ph-container" style={{ maxWidth: '500px' }}>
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
            PURPLE HAZE • UNIFIED ACCESS PORTAL
          </span>

          <h1
            style={{
              margin: '0 0 0.4rem',
              fontSize: '1.5rem',
              fontWeight: 700,
              letterSpacing: '-0.02em',
            }}
          >
            {mode === 'signin'
              ? 'Sign in to Purple Haze'
              : 'Create Resident Account'}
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
              ? 'One secure sign-in for Residents, Caretaker Desk, and Property Management. Your role routes automatically.'
              : 'Verified Purple Haze tenants only. Admin & Super Admin accounts are provisioned exclusively by Property Management.'}
          </p>

          {/* Mode Toggle Tabs */}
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
                  placeholder="name@purplehaze.co.ke"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="ph-label" htmlFor="login-password">
                  PASSWORD
                </label>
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

              <button type="submit" className="btn-gold" style={{ width: '100%' }}>
                Sign In to Portal
              </button>

              
              <div
                style={{
                  marginTop: '0.6rem',
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--border-subtle)',
                }}
              >
                <span
                  style={{
                    display: 'block',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    letterSpacing: '0.07em',
                    color: 'var(--text-secondary)',
                    marginBottom: '0.6rem',
                  }}
                >
                  QUICK DEMO LOGIN
                </span>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '0.5rem',
                  }}
                >
                  {accounts
                    .filter((a) => a.status === 'active')
                    .slice(0, 3)
                    .map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        className="btn-ghost"
                        style={{
                          padding: '0.55rem 0.45rem',
                          fontSize: '0.76rem',
                          textAlign: 'center',
                        }}
                        onClick={() => onLoginSuccess(acc)}
                      >
                        {acc.role === 'resident'
                          ? 'Resident'
                          : acc.role === 'admin'
                          ? 'Caretaker'
                          : 'Super Admin'}
                      </button>
                    ))}
                </div>
              </div>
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
                  placeholder="e.g., Wanjiku Njoroge"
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
                    placeholder="+254 712 345 678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="ph-label" htmlFor="reg-unit">
                    APARTMENT / UNIT
                  </label>
                  <input
                    id="reg-unit"
                    type="text"
                    className="ph-input"
                    placeholder="e.g., Apt B-402"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    required
                  />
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
                  placeholder="resident@example.com"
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
                    PASSWORD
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

              <button type="submit" className="btn-gold" style={{ width: '100%' }}>
                Register Resident Account
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export default SignInPage;