import React, { useState } from 'react';

const BUILDING_INVITE_CODE = 'PH-KILELESHWA-2026';

function SignInPage({ accounts = [], onLoginSuccess, onRegisterResident, onBackToLanding }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Resident Sign-Up fields (Role is strictly locked to 'resident')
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
        'No account found with that email. Use one of the quick demo logins below or register as a resident.'
      );
      return;
    }

    if (matched.status === 'suspended') {
      setError('This staff account has been suspended by Property Management.');
      return;
    }

    onLoginSuccess(matched);
  };

  const handleSignUpSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (inviteCode.trim().toUpperCase() !== BUILDING_INVITE_CODE) {
      setError(
        `Invalid Purple Haze building invite code. Try "${BUILDING_INVITE_CODE}".`
      );
      return;
    }

    if (!fullName.trim() || !email.trim() || !phone.trim() || !unit.trim()) {
      setError('Please fill in all resident registration fields.');
      return;
    }

    const exists = accounts.some(
      (acc) => acc.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (exists) {
      setError('An account with this email already exists. Please sign in.');
      return;
    }

    const newResident = {
      id: `USR-${Date.now()}`,
      name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      unit: unit.trim(),
      role: 'resident',
      status: 'active',
    };

    onRegisterResident(newResident);
  };