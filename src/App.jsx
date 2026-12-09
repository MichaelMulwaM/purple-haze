import React, { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signOut,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  arrayUnion,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, secondaryAuth, db } from './firebase/config';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import SignInPage from './pages/SignInPage';
import ResidentPortalPage from './pages/ResidentPortalPage';
import MaintenanceAdminPage from './pages/MaintenanceAdminPage';
import SuperAdminOverviewPage from './pages/SuperAdminOverviewPage';
import SuperAdminLogsPage from './pages/SuperAdminLogsPage';
import './styles/theme.css';

function getCurrentMonthKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function getDefaultViewForRole(role) {
  if (role === 'super_admin') return 'super_overview';
  if (role === 'admin') return 'admin';
  if (role === 'resident') return 'resident';
  return 'landing';
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'auto' });
}

// Positive values scroll further down from the section's top edge; negative values scroll higher up.
const PUSH_DOWN_PX = {
  'how-it-works': 12,
  'visitor-report': 18,
  'contact-footer': 0,
};

export function App() {
  const [currentView, setCurrentView] = useState('landing');
  const [tickets, setTickets] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  const routeByRole = (user) => {
    setCurrentUser(user);
    setCurrentView(getDefaultViewForRole(user?.role));
    scrollToTop();
  };

  // Keep user session & Firestore profile synced across refreshes
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setCurrentUser(null);
        setAuthChecking(false);
        return;
      }
      try {
        const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (snap.exists()) {
          const profile = { id: firebaseUser.uid, ...snap.data() };
          if (profile.status === 'suspended') {
            await signOut(auth);
            setCurrentUser(null);
            setCurrentView('signin');
            setAuthChecking(false);
            return;
          }
          setCurrentUser(profile);
          setCurrentView((prev) =>
            prev === 'landing' || prev === 'signin'
              ? getDefaultViewForRole(profile.role)
              : prev
          );
        } else {
          setCurrentUser(null);
        }
      } catch (err) {
        console.error('Failed to load user profile:', err);
      } finally {
        setAuthChecking(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Real-time Firestore listener for maintenance tickets (signed-in users only)
  useEffect(() => {
    if (!currentUser) {
      setTickets([]);
      return undefined;
    }

    const ticketsQuery = query(
      collection(db, 'tickets'),
      orderBy('createdTimestamp', 'desc')
    );

    const unsubscribeTickets = onSnapshot(
      ticketsQuery,
      (snapshot) => {
        const loaded = snapshot.docs.map((docSnap) => ({
          ...docSnap.data(),
          firestoreId: docSnap.id,
          id: docSnap.data().id || docSnap.id,
        }));
        setTickets(loaded);
      },
      (err) => {
        console.warn('Tickets listener error:', err.message);
      }
    );

    return () => unsubscribeTickets();
  }, [currentUser]);

  // Real-time Firestore listener for user & staff accounts (staff roles only)
  useEffect(() => {
    if (
      !currentUser ||
      (currentUser.role !== 'admin' && currentUser.role !== 'super_admin')
    ) {
      setAccounts([]);
      return undefined;
    }

    const unsubscribeUsers = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        const loaded = snapshot.docs.map((docSnap) => ({
          ...docSnap.data(),
          id: docSnap.id,
        }));
        setAccounts(loaded);
      },
      (err) => {
        console.warn('Users listener error:', err.message);
      }
    );

    return () => unsubscribeUsers();
  }, [currentUser]);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      setCurrentView('landing');
      scrollToTop();
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  };

  const handleVisitorReport = async (visitorPayload) => {
    const ticketId = `TKT-${Math.floor(4900 + Math.random() * 900)}`;
    const now = new Date();
    const newTicket = {
      id: ticketId,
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
      createdAtIso: now.toISOString(),
      createdAt: now.toLocaleDateString('en-KE', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      monthKey: getCurrentMonthKey(),
      caretakerNote: 'Submitted by visitor—pending caretaker verification.',
      followUps: [],
      createdTimestamp: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'tickets', ticketId), newTicket);
    } catch (err) {
      console.error('Failed to submit visitor report:', err);
    }
  };

  const handleCreateTicket = async (newTicket) => {
    const ticketId =
      newTicket.id || `TKT-${Math.floor(4900 + Math.random() * 900)}`;
    const now = new Date();
    const payload = {
      ...newTicket,
      id: ticketId,
      monthKey: newTicket.monthKey || getCurrentMonthKey(),
      createdAtIso: newTicket.createdAtIso || now.toISOString(),
      createdAt:
        newTicket.createdAt && newTicket.createdAt !== 'Just now'
          ? newTicket.createdAt
          : now.toLocaleDateString('en-KE', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            }),
      followUps: newTicket.followUps || [],
      createdTimestamp: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'tickets', ticketId), payload);
    } catch (err) {
      console.error('Failed to create ticket:', err);
    }
  };

  const handleAddFollowUp = async (
    ticketId,
    note,
    author,
    options = {}
  ) => {
    const target = tickets.find(
      (t) => t.id === ticketId || t.firestoreId === ticketId
    );
    const docId = target?.firestoreId || ticketId;
    const isReopening =
      Boolean(options.reopenTicket) || target?.status === 'Solved';

    const updates = {
      status: 'Needs Follow-Up',
      followUps: arrayUnion({
        author,
        note,
        reopened: isReopening,
        createdAt: new Date().toLocaleDateString('en-KE', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
      }),
      updatedTimestamp: serverTimestamp(),
    };

    if (isReopening) {
      updates.reopenedAt = new Date().toISOString();
      updates.reopenedBy = author;
    }

    try {
      await updateDoc(doc(db, 'tickets', docId), updates);
    } catch (err) {
      console.error('Failed to add follow-up:', err);
    }
  };

  const handleUpdateTicket = async (ticketId, updates) => {
    const target = tickets.find(
      (t) => t.id === ticketId || t.firestoreId === ticketId
    );
    const docId = target?.firestoreId || ticketId;

    try {
      await updateDoc(doc(db, 'tickets', docId), {
        ...updates,
        updatedTimestamp: serverTimestamp(),
      });
    } catch (err) {
      console.error('Failed to update ticket:', err);
    }
  };

  const handleRegisterResident = (newResident) => {
    routeByRole(newResident);
  };

  const handleCreateAdminAccount = async (newStaff) => {
    const tempPassword = newStaff.password || 'PurpleHaze@2026';
    try {
      const cred = await createUserWithEmailAndPassword(
        secondaryAuth,
        newStaff.email.trim(),
        tempPassword
      );

      const staffDoc = {
        id: cred.user.uid,
        name: newStaff.name.trim(),
        email: newStaff.email.trim().toLowerCase(),
        phone: newStaff.phone.trim(),
        unit: newStaff.unit || 'Management / Desk',
        role: newStaff.role || 'admin',
        status: 'active',
        createdAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'users', cred.user.uid), staffDoc);
      await signOut(secondaryAuth);
    } catch (err) {
      console.error('Failed to provision staff account:', err);
      alert(
        err?.message ||
          'Could not create staff login. Ensure the email is not already registered.'
      );
    }
  };

  const handleToggleAccountStatus = async (accountId) => {
    const target = accounts.find((acc) => acc.id === accountId);
    if (!target) return;

    const nextStatus = target.status === 'active' ? 'suspended' : 'active';
    try {
      await updateDoc(doc(db, 'users', accountId), { status: nextStatus });
    } catch (err) {
      console.error('Failed to toggle account status:', err);
    }
  };

  const handleDeleteResidentAccount = async (accountId) => {
    try {
      await deleteDoc(doc(db, 'users', accountId));
    } catch (err) {
      console.error('Failed to remove resident account:', err);
    }
  };

  // Role-locked navigation (signed-in users stay inside their active portal)
  let navItems = [];
  if (!currentUser) {
    navItems =
      currentView === 'landing'
        ? [
            { id: 'landing', label: 'Overview' },
            { id: 'how-it-works', label: 'How It Works' },
            { id: 'visitor-report', label: 'Report as Visitor' },
            { id: 'contact-footer', label: 'Contact' },
          ]
        : [
            { id: 'landing', label: 'Overview' },
            { id: 'contact-footer', label: 'Contact' },
          ];
  } else if (currentUser.role === 'super_admin') {
    navItems = [
      { id: 'super_overview', label: 'Executive Overview' },
      { id: 'super_logs', label: 'Maintenance Logs' },
      { id: 'contact-footer', label: 'Contact' },
    ];
  } else if (currentUser.role === 'admin') {
    navItems = [
      { id: 'admin', label: 'Maintenance Queue' },
      { id: 'contact-footer', label: 'Contact' },
    ];
  } else {
    navItems = [
      { id: 'resident', label: 'My Tickets' },
      { id: 'contact-footer', label: 'Contact' },
    ];
  }

  const scrollToSection = (targetId) => {
    const el = document.getElementById(targetId);
    if (!el) return;

    const scroller = document.scrollingElement || document.documentElement;
    const currentScrollY = window.scrollY || scroller.scrollTop || 0;
    const elDocumentTop = el.getBoundingClientRect().top + currentScrollY;
    const pushDown = PUSH_DOWN_PX[targetId] ?? 0;
    const targetY = Math.max(0, Math.round(elDocumentTop + pushDown));

    scroller.scrollTo({ top: targetY, behavior: 'auto' });
    window.scrollTo({ top: targetY, behavior: 'auto' });
  };

  const handleNavClick = (targetId) => {
    if (
      currentView === 'landing' &&
      (targetId === 'how-it-works' ||
        targetId === 'visitor-report' ||
        targetId === 'contact-footer')
    ) {
      scrollToSection(targetId);
      return;
    }
    if (targetId === 'contact-footer') {
      scrollToSection('contact-footer');
      return;
    }
    setCurrentView(targetId);
    scrollToTop();
  };

  const handleBrandClick = () => {
    if (currentUser) {
      setCurrentView(getDefaultViewForRole(currentUser.role));
    } else {
      setCurrentView('landing');
    }
    scrollToTop();
  };

  const rightAction = currentUser
    ? {
        label: 'Sign Out',
        variant: 'ghost',
        onClick: handleSignOut,
      }
    : {
        label: currentView === 'signin' ? 'Overview' : 'Portal Sign In',
        variant: currentView === 'signin' ? 'ghost' : 'gold',
        onClick: () => {
          setCurrentView(currentView === 'signin' ? 'landing' : 'signin');
          scrollToTop();
        },
      };

  return (
    <ThemeProvider>
      <div className="ph-app">
        {authChecking ? (
          <div
            style={{
              minHeight: '100vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'var(--bg-canvas)',
              color: 'var(--text-secondary)',
              fontSize: '0.88rem',
              letterSpacing: '0.06em',
            }}
          >
            Restoring Purple Haze session...
          </div>
        ) : (
          <>
            <Navbar
              currentView={currentView}
              onNavigate={handleNavClick}
              onBrandClick={handleBrandClick}
              navItems={navItems}
              portalTag="KILELESHWA • NAIROBI"
              rightAction={rightAction}
              currentUser={currentUser}
            />

            <main style={{ flex: 1 }}>
              {currentView === 'landing' && (
                <LandingPage
                  currentUser={currentUser}
                  onGoToDashboard={() => {
                    setCurrentView(getDefaultViewForRole(currentUser?.role));
                    scrollToTop();
                  }}
                  onNavigateToPortal={() => {
                    setCurrentView('signin');
                    scrollToTop();
                  }}
                  onSubmitVisitorReport={handleVisitorReport}
                />
              )}

              {currentView === 'signin' && (
                <SignInPage
                  onLoginSuccess={routeByRole}
                  onRegisterResident={handleRegisterResident}
                  onBackToLanding={() => {
                    setCurrentView('landing');
                    scrollToTop();
                  }}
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
                  currentUser={currentUser}
                  tickets={tickets}
                  onUpdateTicket={handleUpdateTicket}
                />
              )}

              {currentView === 'super_overview' && (
                <SuperAdminOverviewPage
                  tickets={tickets}
                  accounts={accounts}
                  onCreateAdminAccount={handleCreateAdminAccount}
                  onToggleAccountStatus={handleToggleAccountStatus}
                  onDeleteResidentAccount={handleDeleteResidentAccount}
                  onOpenLogs={() => {
                    setCurrentView('super_logs');
                    scrollToTop();
                  }}
                />
              )}

              {currentView === 'super_logs' && (
                <SuperAdminLogsPage
                  tickets={tickets}
                  accounts={accounts}
                  onCreateAdminAccount={handleCreateAdminAccount}
                  onBackToOverview={() => {
                    setCurrentView('super_overview');
                    scrollToTop();
                  }}
                />
              )}
            </main>

            <div id="contact-footer">
              <Footer />
            </div>
          </>
        )}
      </div>
    </ThemeProvider>
  );
}

export default App;