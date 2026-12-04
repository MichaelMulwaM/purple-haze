import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import SignInPage from './pages/SignInPage';
import ResidentPortalPage from './pages/ResidentPortalPage';
import MaintenanceAdminPage from './pages/MaintenanceAdminPage';
import SuperAdminOverviewPage from './pages/SuperAdminOverviewPage';
import SuperAdminLogsPage from './pages/SuperAdminLogsPage';
import { MOCK_TICKETS } from './data/mockTickets';
import './styles/theme.css';

export function App() {
  const [currentView, setCurrentView] = useState('landing');
  const [tickets, setTickets] = useState(MOCK_TICKETS);
  const [accounts, setAccounts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  const routeByRole = (user) => {
    setCurrentUser(user);
    if (user.role === 'super_admin') {
      setCurrentView('super_overview');
    } else if (user.role === 'admin') {
      setCurrentView('admin');
    } else {
      setCurrentView('resident');
    }
  };

  const handleVisitorReport = (visitorPayload) => {
    const newTicket = {
      id: `TKT-${Math.floor(4900 + Math.random() * 900)}`,
      title: visitorPayload.title,
      description: visitorPayload.description,
      zone: visitorPayload.zone,
      unit: 'Shared Area',
      urgency: 'Medium',
      status: 'Pending',
      source: 'Visitor',
      submittedBy: 'Anonymous Visitor',
      submittedByEmail: null,
      contactPhone: visitorPayload.contactPhone,
      photoName: visitorPayload.photoName || null,
      photoUrl: visitorPayload.photoUrl || null,
      createdAt: 'Just now',
      monthKey: '2026-12',
      caretakerNote: 'Submitted by visitor—pending caretaker verification.',
      followUps: [],
    };
    setTickets((prev) => [newTicket, ...prev]);
  };

  const handleCreateTicket = (newTicket) => {
    setTickets((prev) => [newTicket, ...prev]);
  };

  const handleAddFollowUp = (ticketId, note, author) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: 'Needs Follow-Up',
              followUps: [...(t.followUps || []), { author, note }],
            }
          : t
      )
    );
  };

  const handleUpdateTicket = (ticketId, updates) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, ...updates } : t))
    );
  };

  const handleRegisterResident = (newResident) => {
    setAccounts((prev) => [...prev, newResident]);
    routeByRole(newResident);
  };

  const handleCreateAdminAccount = (newStaff) => {
    setAccounts((prev) => [...prev, newStaff]);
  };

  const handleToggleAccountStatus = (accountId) => {
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId
          ? { ...acc, status: acc.status === 'active' ? 'suspended' : 'active' }
          : acc
      )
    );
  };

  const navItems =
    currentView === 'landing'
      ? [
          { id: 'landing', label: 'Overview' },
          { id: 'how-it-works', label: 'How It Works' },
          { id: 'visitor-report', label: 'Report as Visitor' },
          { id: 'contact-footer', label: 'Contact' },
        ]
      : [
          { id: 'landing', label: 'Overview' },
          { id: 'resident', label: 'Resident Portal' },
          { id: 'admin', label: 'Maintenance Admin' },
          { id: 'super_overview', label: 'Super Admin' },
          { id: 'super_logs', label: 'Maintenance Logs' },
        ];

  const handleNavClick = (targetId) => {
    if (
      currentView === 'landing' &&
      (targetId === 'how-it-works' ||
        targetId === 'visitor-report' ||
        targetId === 'contact-footer')
    ) {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    if (targetId === 'contact-footer') {
      const footerEl = document.getElementById('contact-footer');
      if (footerEl) {
        footerEl.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    setCurrentView(targetId);
  };

  return (
    <ThemeProvider>
      <div className="ph-app">
        <Navbar
          currentView={currentView}
          onNavigate={handleNavClick}
          navItems={navItems}
          portalTag="KILELESHWA • NAIROBI"
          rightAction={{
            label: currentView === 'signin' ? 'Overview' : 'Portal Sign In',
            variant: currentView === 'signin' ? 'ghost' : 'gold',
            onClick: () =>
              setCurrentView(currentView === 'signin' ? 'landing' : 'signin'),
          }}
        />

        <main style={{ flex: 1 }}>
          {currentView === 'landing' && (
            <LandingPage
              onNavigateToPortal={() => setCurrentView('signin')}
              onSubmitVisitorReport={handleVisitorReport}
            />
          )}

          {currentView === 'signin' && (
            <SignInPage
              accounts={accounts}
              onLoginSuccess={routeByRole}
              onRegisterResident={handleRegisterResident}
              onBackToLanding={() => setCurrentView('landing')}
            />
          )}

          {currentView === 'resident' && (
            <ResidentPortalPage
              currentUser={currentUser}
              tickets={tickets}
              onCreateTicket={handleCreateTicket}
              onAddFollowUp={handleAddFollowUp}
            />
          )}

          {currentView === 'admin' && (
            <MaintenanceAdminPage
              tickets={tickets}
              onUpdateTicket={handleUpdateTicket}
              onOpenMonthlyLogs={() => setCurrentView('super_logs')}
            />
          )}

          {currentView === 'super_overview' && (
            <SuperAdminOverviewPage
              tickets={tickets}
              accounts={accounts}
              onCreateAdminAccount={handleCreateAdminAccount}
              onToggleAccountStatus={handleToggleAccountStatus}
              onOpenLogs={() => setCurrentView('super_logs')}
            />
          )}

          {currentView === 'super_logs' && (
            <SuperAdminLogsPage
              tickets={tickets}
              accounts={accounts}
              onCreateAdminAccount={handleCreateAdminAccount}
              onBackToOverview={() => setCurrentView('super_overview')}
            />
          )}
        </main>

        <div id="contact-footer">
          <Footer />
        </div>
      </div>
    </ThemeProvider>
  );
}

export default App;